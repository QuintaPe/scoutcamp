import { check, validationResult } from 'express-validator';

// Campo obligatorio y no vacío; `type` es el método de express-validator
// que comprueba el tipo (isString, isInt, isObject, isISO8601...).
const field = (name, type, { allowEmpty = false } = {}) => {
  let chain = check(name).exists().withMessage('is_required').bail();
  if (!allowEmpty) chain = chain.notEmpty().withMessage('is_empty').bail();
  chain = chain[type]().withMessage('invalid_type');
  return type === 'isISO8601' ? chain.toDate() : chain;
};

const validate = (req, res, next) => {
  const result = validationResult(req);
  if (result.isEmpty()) return next();
  res.status(422).json({ errors: result.array() });
};

const rules = (...chains) => [...chains, validate];

const id = field('id', 'isString');
const dates = [field('entryDate', 'isISO8601'), field('exitDate', 'isISO8601')];
const table = [
  field('page', 'isInt', { allowEmpty: true }),
  field('size', 'isInt', { allowEmpty: true }),
  field('search', 'isString', { allowEmpty: true }),
  field('filters', 'isObject', { allowEmpty: true }),
  field('sort', 'isString', { allowEmpty: true }),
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
