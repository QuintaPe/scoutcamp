import CampingLodging from '../models/campingLodging.js';

const campingLodgingController = {};

campingLodgingController.getCampingLodgings = async (req, res) => {
  res.json(await CampingLodging.search(null, { camping: req.params.id }));
};

campingLodgingController.getAvailableLodgings = async (req, res) => {
  const { entryDate, exitDate, opts } = req.query;
  res.json(await CampingLodging.getAvailableLodgings(req.params.id, entryDate, exitDate, opts));
};

export default campingLodgingController;
