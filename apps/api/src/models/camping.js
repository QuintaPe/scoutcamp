import { Schema, Types, model } from 'mongoose';
import databaseSchema from './database.js';
import CampingRelation from './campingRelation.js';
import { arrayToObj } from '../helpers/functions.js';
import { Unauthorized } from '../errors.js';
const campingSchema = databaseSchema.clone();

const location = {
  country: { type: String, required: true },
  community: { type: String, required: true },
  city: { type: String, required: true },
  locality: { type: String, required: true },
  street: { type: String, required: true },
  streetNumber: { type: String, required: true },
  postalCode: { type: String, required: true },
  coords: {
    type: { type: String, enum: ['Point'], required: true },
    // Orden de GeoJSON: [longitud, latitud].
    coordinates: { type: [Number], required: true },
  },
};

const checkTime = {
  from: { type: String },
  to: { type: String },
};

const contactInformation = {
  phone: { type: String },
  email: { type: String },
};

campingSchema.add({
  name: { type: String, required: true },
  description: { type: String, required: true },
  location: location,
  available: { type: Boolean, default: true },
  images: { type: [Schema.Types.ObjectId], ref: 'Document' }, // required: true
  amenities: { type: String },
  rules: { type: String },
  nearestLocations: { type: String },
  checkInTime: checkTime,
  checkOutTime: checkTime,
  contactInformation: contactInformation,
  bail: { type: Number, min: 0 },
  cancellationPolicy: { type: String },
  paymentMethods: [{ type: String }],
  owner: { type: Schema.Types.ObjectId, ref: 'User' },
  // Cambia con cada reserva: dos reservas a la vez chocan al escribirlo (ver Camping.lockBookings).
  bookingLock: { type: Schema.Types.ObjectId, select: false },
});

campingSchema.virtual('lodgings');
campingSchema.index({ 'location.coords': '2dsphere' });

/**
 * Pone en fila las reservas de un campamento. Debe ser lo primero de la transacción:
 * si otra reserva se adelanta, MongoDB repite esta entera, que ya ve las plazas ocupadas.
 */
campingSchema.statics.lockBookings = function (id, session) {
  return this.findByIdAndUpdate(id, { bookingLock: new Types.ObjectId() }, { session, timestamps: false, returnDocument: 'after' });
};

campingSchema.statics.createOrUpdate = async function (data, user, session) {
  const Camping = this;
  const { _id, ...otherData } = data;

  const camping = _id ? await Camping.findById(_id) : new Camping({ ...otherData, owner: user });
  if (_id && !camping?.owner.equals(user)) {
    throw new Unauthorized();
  }
  if (_id) camping.set(otherData);
  await camping.save({ session });
  return camping;
};

campingSchema.statics.getCampings = async function (page, size, user, opts) {
  const Camping = this;

  const filters = [
    {
      $lookup: {
        from: 'camping_lodgings',
        localField: '_id',
        foreignField: 'camping',
        as: 'lodgings',
      },
    },
    {
      $lookup: {
        from: 'camping_units',
        localField: 'lodgings._id',
        foreignField: 'lodging',
        as: 'units',
      },
    },
    {
      $lookup: {
        from: 'camping_relations',
        localField: '_id',
        foreignField: 'camping',
        as: 'relations',
      },
    },
    {
      $addFields: {
        ratings: {
          averageRatings: {
            $avg: '$relations.review.rating',
          },
          amount: {
            $size: '$relations.review.rating',
          },
        },
      },
    },
    {
      $addFields: {
        lodgings: {
          $map: {
            input: '$lodgings',
            as: 'lodging',
            in: {
              $mergeObjects: [
                '$$lodging',
                {
                  units: {
                    $filter: {
                      input: '$units',
                      as: 'unit',
                      cond: { $eq: ['$$unit.lodging', '$$lodging._id'] },
                    },
                  },
                },
              ],
            },
          },
        },
      },
    },
    {
      $addFields: {
        totalCapacity: {
          $sum: {
            $map: {
              input: '$lodgings',
              in: { $multiply: ['$$this.capacity', { $size: '$$this.units' }] },
            },
          },
        },
      },
    },
  ];

  if (opts.lat && opts.lng) {
    filters.unshift({
      $geoNear: {
        near: {
          type: 'Point',
          coordinates: [opts.lng, opts.lat],
        },
        distanceField: 'distance',
        spherical: true,
        maxDistance: 20000,
        query: {},
        includeLocs: 'location.coords',
        distanceMultiplier: 0.001,
      },
    });
  }

  if (opts.entryDate && opts.exitDate) {
    filters.push({
      $lookup: {
        from: 'bookings',
        let: { campingId: '$_id' },
        pipeline: [
          {
            $match: {
              $expr: {
                $and: [
                  { $eq: ['$camping', '$$campingId'] },
                  { $lte: ['$entryDate', new Date(opts.exitDate)] },
                  { $gte: ['$exitDate', new Date(opts.entryDate)] },
                ],
              },
              status: { $nin: ['rejected', 'cancelled']},
            },
          },
          {
            $lookup: {
              from: 'camping_units',
              localField: 'units',
              foreignField: '_id',
              as: 'unitsInfo',
            },
          },
          {
            $unwind: {
              path: '$unitsInfo',
              preserveNullAndEmptyArrays: true,
            },
          },
          {
            $lookup: {
              from: 'camping_lodgings',
              localField: 'unitsInfo.lodging',
              foreignField: '_id',
              as: 'lodgingInfo',
            },
          },
          {
            $unwind: {
              path: '$lodgingInfo',
              preserveNullAndEmptyArrays: true,
            },
          },
        ],
        as: 'bookingInfo',
      },
    }, 
    {
      $addFields: {
        availableCapacity: {
          $subtract: [
            '$totalCapacity',
            { $sum: { $ifNull: ['$bookingInfo.lodgingInfo.capacity', 0] } },
          ],
        },
      },
    });
  }

  if (opts.capacity) {
    filters.push({
      // Sin fechas no hay plazas libres calculadas: cuenta la capacidad total.
      $match: {
        $expr: { $gte: [{ $ifNull: ['$availableCapacity', '$totalCapacity'] }, opts.capacity] },
      },
    });
  }

  if (opts.campings) {
    filters.push({
      $match: {
        _id: { $in: opts.campings },
      }
    });
  }

  const limit = +size || 10000;
  filters.push(
    // relations lleva datos de otros usuarios (quién lo tiene en favoritos).
    { $unset: ['units', 'bookingInfo', 'relations', 'contactInformation', 'bookingLock'] },
    // Página y total de resultados en una sola consulta.
    {
      $facet: {
        items: [{ $skip: +page * limit }, { $limit: limit }],
        total: [{ $count: 'count' }],
      },
    },
  );

  const [{ items, total }] = await Camping.aggregate(filters);
  let campings = items;

  // Favorito y reseña del usuario en cada campamento.
  if (user) {
    const relations = await CampingRelation.search(null, { camping: campings.map((c) => c._id), user });
    const byCamping = arrayToObj(relations.items, 'camping');
    campings = campings.map((camping) => ({ ...camping, relation: byCamping[camping._id] || null }));
  }
  return { items: campings, total: total[0]?.count ?? 0 };
};

export default model('Camping', campingSchema);
