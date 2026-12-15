import Booking from '../models/booking.js';
import CampingRelation from '../models/campingRelation.js';

const REVIEW_WINDOW_DAYS = 7;
const campingRelationController = {};

// Marca o desmarca un favorito y guarda la reseña. Solo se puede reseñar un
// campamento en el que se ha estado en los últimos días.
campingRelationController.create = async (req, res) => {
  const camping = req.params.id;
  const user = req.user._id;
  const { favorite, review } = req.body;

  const relation = (await CampingRelation.findOne({ camping, user })) ?? new CampingRelation({ camping, user });

  if (typeof favorite === 'boolean') {
    relation.favorite = favorite;
  }

  if (review) {
    const since = new Date();
    since.setDate(since.getDate() - REVIEW_WINDOW_DAYS);
    const recentStay = await Booking.exists({ user, camping, exitDate: { $gte: since, $lte: new Date() } });
    if (recentStay) {
      relation.review = review;
    }
  }

  if (!relation.favorite && !relation.review) {
    if (!relation.isNew) await relation.deleteOne();
  } else {
    await relation.save();
  }
  res.json(relation);
};

campingRelationController.getCampingReviews = async (req, res) => {
  const { page, size } = req.query.opts ?? {};
  const filters = { camping: req.params.id, review: { $ne: null } };
  const author = { path: 'user', select: 'attributes.firstname attributes.lastname attributes.avatar' };
  res.json(await CampingRelation.search(['user', 'camping', 'review'], filters, size, page, '', author));
};

export default campingRelationController;
