import i18n from 'i18n';
import mongoose, { isValidObjectId } from 'mongoose';
import Booking from '../models/booking.js';
import Camping from '../models/camping.js';
import User from '../models/user.js';
import CampingUnit from '../models/campingUnit.js';
import CampingLodging from '../models/campingLodging.js';
import { HandledError, NotFound, Unauthorized } from '../errors.js';
import { arrayToObj, daysBetweenDates, formatDate } from '../helpers/functions.js';
import { textSearch } from '../helpers/textSearch.js';
import { sendEmail } from '../mailer.js';

const bookingController = {};

// El aviso es secundario: si falla el correo, la reserva ya está guardada y la
// petición no debe darse por fallida.
const notify = async (receiver, subjectKey, messageKey, params) => {
  try {
    i18n.setLocale(receiver.lang);
    await sendEmail(receiver, i18n.__(subjectKey), i18n.__mf(messageKey, params));
  } catch (err) {
    console.error('No se pudo enviar el aviso de la reserva:', err.message);
  }
};

const bookingDates = (booking) => ({
  entryDate: formatDate(booking.entryDate),
  exitDate: formatDate(booking.exitDate),
});

bookingController.createBooking = async (req, res) => {
  const { id } = req.params;
  const { entryDate, exitDate, lodgings, manager, paymentMethod } = req.body;
  const totalDays = daysBetweenDates(exitDate, entryDate);
  const requested = Object.entries(lodgings);
  const isValid = ([lodging, amount]) => isValidObjectId(lodging) && Number.isInteger(amount) && amount > 0;
  if (totalDays < 1 || !requested.length || !requested.every(isValid)) {
    throw new HandledError('invalid_booking', 'Invalid dates or lodgings');
  }

  // Comprobar y guardar van juntos: dos reservas a la vez no pueden llevarse la misma unidad.
  // Dentro de una transacción las consultas tienen que ir de una en una.
  const { booking, camping } = await mongoose.connection.transaction(async (session) => {
    const camping = await Camping.lockBookings(id, session);
    if (!camping) {
      throw new NotFound(id, 'Camping');
    }
    const booked = await CampingUnit.getCampingUnitBooked(id, entryDate, exitDate, session);
    const ids = requested.map(([lodging]) => lodging);
    const found = arrayToObj(await CampingLodging.find({ _id: { $in: ids }, camping: id }).session(session));
    const free = await CampingUnit.find({ lodging: { $in: ids }, _id: { $nin: booked } }, 'lodging').session(session);

    let totalCost = 0;
    const units = requested.flatMap(([lodging, amount]) => {
      const available = free.filter((unit) => unit.lodging.equals(lodging));
      if (!found[lodging] || available.length < amount) {
        throw new HandledError('lodgings_unavailable', 'Lodgings no longer available', 409);
      }
      totalCost += totalDays * found[lodging].feePerNight * amount;
      return available.slice(0, amount).map((unit) => unit._id);
    });

    const booking = await new Booking({
      camping: id,
      entryDate,
      exitDate,
      manager,
      paymentMethod,
      status: 'pending',
      user: req.user._id,
      units,
      totalCost,
    }).save({ session });
    return { booking, camping };
  });

  const owner = await User.findById(camping.owner);
  await notify(owner, 'newBookingSubject', 'newBookingMessage', { camping: camping.name, ...bookingDates(booking) });

  res.status(201).json(booking);
};

bookingController.getCampingBookings = async (req, res) => {
  const { id } = req.params;
  const { page, size, search, filters, sort } = req.query;

  const camping = await Camping.findById(id);
  if (!camping?.owner.equals(req.user._id)) {
    throw new Unauthorized();
  }

  const populate = [
    { path: 'user', select: 'attributes.firstname attributes.lastname attributes.avatar' },
    { path: 'units', select: 'name' },
  ];
  res.json(await Booking.getCampingBookings(id, null, null, { page, size, search, filters, sort, populate }));
};

bookingController.getUserBookings = async (req, res) => {
  const { id } = req.params;
  if (id !== String(req.user._id)) {
    throw new Unauthorized();
  }
  const opts = { filters: {}, ...req.query.opts, populate: ['user', 'units', 'camping'] };
  const isAdmin = req.user.role === 'admin';
  if (isAdmin && opts.search) {
    // Por campamento o por quien reserva.
    const [campings, users] = await Promise.all([
      Camping.find(textSearch(opts.search, ['name', 'location.locality']), '_id').lean(),
      User.find(textSearch(opts.search, ['attributes.firstname', 'attributes.lastname', 'email']), '_id').lean(),
    ]);
    opts.filters = { ...opts.filters, $or: [{ camping: { $in: campings } }, { user: { $in: users } }] };
  }
  res.json(await Booking.getUserBookings(isAdmin ? null : id, opts));
};

bookingController.deleteCampingBooking = async (req, res) => {
  const { id, booking } = req.params;
  const toRemove = await Booking.findOne({ _id: booking, camping: id }).populate('camping');
  if (!toRemove?.camping.owner.equals(req.user._id)) {
    throw new Unauthorized();
  }
  await toRemove.deleteOne();
  res.json({ deleted: booking });
};

// Quién puede pasar una reserva a cada estado.
const canChangeStatus = ({ isOwner, isUser, current, next }) => {
  if (isOwner) {
    return current === 'pending' ? ['accepted', 'rejected'].includes(next) : next === 'cancelled';
  }
  return isUser && next === 'cancelled' && ['accepted', 'pending'].includes(current);
};

bookingController.changeBookingStatus = async (req, res) => {
  const { id, booking: bookingId, status } = req.params;
  const booking = await Booking.findOne({ _id: bookingId, camping: id }).populate('camping');
  if (!booking) {
    throw new HandledError('booking_not_found', 'Booking not found');
  }

  const isOwner = booking.camping.owner.equals(req.user._id);
  const isUser = booking.user.equals(req.user._id);
  if (!canChangeStatus({ isOwner, isUser, current: booking.status, next: status })) {
    throw new Unauthorized();
  }

  booking.status = status;
  await booking.save();

  // Se avisa a la otra parte.
  const receiver = await User.findById(isOwner ? booking.user : booking.camping.owner);
  i18n.setLocale(receiver?.lang);
  await notify(receiver, 'changeBookingStatusSubject', 'changeBookingStatusMessage', {
    camping: booking.camping.name,
    ...bookingDates(booking),
    status: i18n.__(status),
  });

  // Sin el campamento entero: lleva el contacto, que no siempre puede verse.
  res.json(booking.depopulate('camping'));
};

export default bookingController;
