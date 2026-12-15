import mongoose from 'mongoose';

const databaseSchema = new mongoose.Schema({}, { timestamps: true, toJSON: { virtuals: true } });

// "-createdAt,+name" → { createdAt: -1, name: 1 }
const parseSort = (sort) =>
  typeof sort === 'string' && sort
    ? Object.fromEntries(
        sort.split(',').map((part) => {
          const field = part.trim();
          return field.startsWith('-') ? [field.slice(1), -1] : [field.replace(/^\+/, ''), 1];
        }),
      )
    : {};

const MAX_PAGE_SIZE = 10000;

/**
 * Búsqueda paginada común a todos los modelos: devuelve { items, total }.
 * Si se pide un único campo, items es la lista de sus valores.
 */
databaseSchema.statics.search = async function (
  fields = null,
  query = null,
  size = 0,
  page = 0,
  sort = '',
  populate = '',
  lean = false,
) {
  const limit = +size || MAX_PAGE_SIZE;
  const projection = fields ? Object.fromEntries(fields.map((field) => [field, 1])) : {};
  const options = { limit, skip: +size ? limit * +page : 0, sort: parseSort(sort), populate };

  const [items, total] = await Promise.all([
    this.find(query, projection, options).lean(lean),
    this.countDocuments(query),
  ]);

  return { items: fields?.length === 1 ? items.map((item) => item[fields[0]]) : items, total };
};

export default databaseSchema;
