import mongoose from 'mongoose';
import Booking from '../models/booking.js';
import Camping from '../models/camping.js';
import CampingUnit from '../models/campingUnit.js';
import CampingLodging from '../models/campingLodging.js';
import CampingRelation from '../models/campingRelation.js';
import { arrayToObj } from '../helpers/functions.js';
import { textSearch } from '../helpers/textSearch.js';
import { NotFound, Unauthorized } from '../errors.js';

const campingController = {};

const findCamping = async (id) => {
  const camping = await Camping.findById(id).populate('images').lean();
  if (!camping) {
    throw new NotFound(id, 'Camping');
  }
  return camping;
};

// Lo que el gestor necesita saber de cada campamento: reservas en pie y alojamientos.
const summarize = async (campings) => {
  const camping = { $in: campings.map((c) => c._id) };
  const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const countIf = (status) => ({ $sum: { $cond: [{ $eq: ['$status', status] }, 1, 0] } });
  const isComing = { $and: [{ $eq: ['$status', 'accepted'] }, { $gt: ['$entryDate', yesterday] }] };

  const [bookings, lodgings] = await Promise.all([
    Booking.aggregate([
      { $match: { camping, exitDate: { $gt: yesterday } } },
      {
        $group: {
          _id: '$camping',
          pending: countIf('pending'),
          accepted: countIf('accepted'),
          nextEntry: { $min: { $cond: [isComing, '$entryDate', null] } },
        },
      },
    ]),
    CampingLodging.aggregate([{ $match: { camping } }, { $group: { _id: '$camping', count: { $sum: 1 } } }]),
  ]);
  const bookingsOf = arrayToObj(bookings, '_id');
  const lodgingsOf = arrayToObj(lodgings, '_id');

  return campings.map((c) => ({
    ...c.toJSON(),
    summary: {
      pending: bookingsOf[c._id]?.pending ?? 0,
      accepted: bookingsOf[c._id]?.accepted ?? 0,
      nextEntry: bookingsOf[c._id]?.nextEntry ?? null,
      lodgings: lodgingsOf[c._id]?.count ?? 0,
    },
  }));
};

// Campamentos del gestor (todos, si es admin).
campingController.getOwnCampings = async (req, res) => {
  const { page, size, search, filters, sort } = req.query.opts ?? {};
  const isAdmin = req.user.role === 'admin';
  const query = { ...filters, ...textSearch(search, ['name', 'location.locality', 'location.community']) };
  if (!isAdmin) {
    query.owner = req.user._id;
  }
  // La administración también ve quién lo gestiona.
  const populate = isAdmin ? { path: 'owner', select: 'email attributes.firstname attributes.lastname' } : '';
  const { items, total } = await Camping.search(null, query, size, page, sort, populate);
  res.json({ items: await summarize(items), total });
};

campingController.getFavoriteCampings = async (req, res) => {
  const { page, size } = req.query.opts ?? {};
  const user = req.user._id;
  // Todos los favoritos: la página la aplica getCampings.
  const favorites = await CampingRelation.search(['camping'], { user, favorite: true });
  res.json(await Camping.getCampings(page, size, user, { campings: favorites.items }));
};

campingController.getAvailableCampings = async (req, res) => {
  const { lat, lng, entryDate, exitDate, capacity } = req.query;
  const { page = 0, size = 10000 } = req.query.opts ?? {};
  res.json(await Camping.getCampings(page, size, req.user?._id, { lat, lng, entryDate, exitDate, capacity }));
};

campingController.getCamping = async (req, res) => {
  // El contacto solo se da con la reserva aceptada.
  const { contactInformation, ...camping } = await findCamping(req.params.id);
  res.json(camping);
};

// Campamento con sus alojamientos y las unidades de cada uno.
campingController.getFullCamping = async (req, res) => {
  const camping = await findCamping(req.params.id);
  if (req.user.role !== 'admin' && !camping.owner?.equals(req.user._id)) {
    delete camping.contactInformation;
  }
  const lodgings = await CampingLodging.find({ camping: camping._id });
  const units = await CampingUnit.find({ lodging: { $in: lodgings.map((l) => l._id) } });
  // toJSON para conservar los virtuals (id) igual que antes.
  camping.lodgings = lodgings.map((lodging) => ({
    ...lodging.toJSON(),
    units: units.filter((unit) => unit.lodging.equals(lodging._id)).map((unit) => unit.toJSON()),
  }));
  res.json(camping);
};

// Crea o actualiza un campamento junto a sus alojamientos.
campingController.createCamping = async (req, res) => {
  const { owner, ...data } = req.body;
  const camping = await mongoose.connection.transaction(async (session) => {
    const saved = await Camping.createOrUpdate(data, req.user._id, session);
    await CampingLodging.createOrUpdate(saved._id, data.lodgings, session);
    return saved;
  });
  res.status(201).json({ camping });
};

campingController.deleteCamping = async (req, res) => {
  const camping = await Camping.findById(req.params.id).lean();
  if (!camping) {
    throw new NotFound(req.params.id, 'Camping');
  }
  if (req.user.role !== 'admin' && !camping.owner?.equals(req.user._id)) {
    throw new Unauthorized();
  }

  const lodgings = await CampingLodging.find({ camping: camping._id }, '_id').lean();
  await Promise.all([
    Camping.deleteOne({ _id: camping._id }),
    CampingUnit.deleteMany({ lodging: { $in: lodgings.map((l) => l._id) } }),
    CampingLodging.deleteMany({ camping: camping._id }),
  ]);
  res.json({ message: 'Camping deleted successfully' });
};

export default campingController;
