import { check, validationResult } from 'express-validator';

// Campo obligatorio y no vacío; `type` es el método de express-validator
// que comprueba el tipo (isString, isInt, isObject, isISO8601...).
const field = (name, type) => {
  const chain = check(name)
    .exists().withMessage('is_required').bail()
    .notEmpty().withMessage('is_empty').bail()[type]().withMessage('invalid_type');
  return type === 'isISO8601' ? chain.toDate() : chain;
};

// Si falta o está vacío se acepta; si viene, debe ser del tipo indicado.
const optionalField = (name, type) =>
  check(name).optional({ values: 'falsy' })[type]().withMessage('invalid_type');

const validate = (req, res, next) => {
  const result = validationResult(req);
  if (result.isEmpty()) return next();
  res.status(422).json({ errors: result.array() });
};

const rules = (...chains) => [...chains, validate];

const id = field('id', 'isString');
const dates = [field('entryDate', 'isISO8601'), field('exitDate', 'isISO8601')];
const table = [
  optionalField('page', 'isInt'),
  optionalField('size', 'isInt'),
  optionalField('search', 'isString'),
  optionalField('filters', 'isObject'),
  optionalField('sort', 'isString'),
];

export const validateCampingLodgings = rules(id);
export const validateAvailableLodgings = rules(id, ...dates);
export const validateCreateBooking = rules(
  id,
  ...dates,
  field('lodgings', 'isObject'),
  field('paymentMethod', 'isString'),
);
export const validateCampingBookings = rules(...table, id);
