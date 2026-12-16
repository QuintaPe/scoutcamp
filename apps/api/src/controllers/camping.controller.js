import mongoose from 'mongoose';
import Camping from '../models/camping.js';
import CampingUnit from '../models/campingUnit.js';
import CampingLodging from '../models/campingLodging.js';
import CampingRelation from '../models/campingRelation.js';
import { NotFound, Unauthorized } from '../errors.js';

const campingController = {};

const findCamping = async (id) => {
  const camping = await Camping.findById(id).populate('images').lean();
  if (!camping) {
    throw new NotFound(id, 'Camping');
  }
  return camping;
};

// Campamentos del gestor (todos, si es admin).
campingController.getOwnCampings = async (req, res) => {
  const { page, size, filters, sort } = req.query.opts ?? {};
  const query = req.user.role === 'admin' ? { ...filters } : { ...filters, owner: req.user._id };
  res.json(await Camping.search(null, query, size, page, sort));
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
