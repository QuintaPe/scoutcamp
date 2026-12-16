import { Schema, model } from 'mongoose';
import databaseSchema from './database.js';
import CampingRelation from './campingRelation.js';
import { arrayToObj } from '../helpers/functions.js';

const BookingSchema = databaseSchema.clone();

const manager = {
  firstname: { type: String, required: true },
  lastname: { type: String, required: true },
  phone: { type: String, required: true },
  email: { type: String, required: true },
};

BookingSchema.add({
  camping: { type: Schema.Types.ObjectId, ref: 'Camping', required: true },
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  manager: manager,
  entryDate: { type: Date, required: true },
  exitDate: { type: Date, required: true },
  units: { type: [Schema.Types.ObjectId], ref: 'CampingUnit', required: true },
  totalCost: { type: Number, required: true },
  paymentMethod: { type: String, required: true },
  status: { type: String, enum: ['pending', 'accepted', 'rejected', 'cancelled'], required: true },
});

BookingSchema.statics.getCampingBookings = async function (
  camping,
  entryDate,
  exitDate,
  opts
) {
  const Booking = this;
  const { page, size, filters, sort, fields, populate } = opts ?? {};

  const searchFilters = { ...filters, camping };

  if (entryDate && exitDate) {
    searchFilters.entryDate = { $lte: exitDate };
    searchFilters.exitDate = { $gte: entryDate }; 
  }

  return Booking.search(
    fields || null,
    searchFilters,
    size,
    page,
    sort,
    populate
  );
};

BookingSchema.statics.getUserBookings = async function (user, opts) {
  const Booking = this;
  const { page, size, filters = {}, sort, fields, populate } = opts ?? {};
  if (user) {
    filters.user = user;
  }

  const bookings = await Booking.search(fields || null, filters, size, page, sort, populate, true);
  const relationFilters = {
    camping: bookings.items.map(book => book.camping?._id).filter(Boolean),
    user
  };
  let campingRelations = await CampingRelation.search(['camping', 'favorite', 'review'], relationFilters, 0);
  campingRelations = arrayToObj(campingRelations.items, 'camping');
  bookings.items = bookings.items.map((book) => {
    const relation = campingRelations[book.camping?._id];
    if (!book.camping || book.status === 'accepted') {
      return { ...book, relation };
    }
    // El contacto del campamento solo se da con la reserva aceptada.
    const { contactInformation, ...camping } = book.camping;
    return { ...book, camping, relation };
  });
  return bookings;
};

export default model('Booking', BookingSchema);
