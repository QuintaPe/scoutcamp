import User from '../models/user.js';
import { textSearch } from '../helpers/textSearch.js';
import { NotFound, Unauthorized } from '../errors.js';

const isAdmin = (req) => req.user.role === 'admin';
const isSelfOrAdmin = (req, id) => isAdmin(req) || String(req.user._id) === String(id);

// Campos que se pueden editar desde el perfil. La contraseña tiene su propio
// flujo (recuperación) y el rol solo lo cambia un administrador.
const editableFields = (req) => {
  const { email, lang, attributes, role } = req.body;
  const data = { email, lang, attributes };
  if (isAdmin(req) && role) {
    data.role = role;
  }
  return Object.fromEntries(Object.entries(data).filter(([, value]) => value !== undefined));
};

const USER_TEXT = ['attributes.firstname', 'attributes.lastname', 'email'];

const userCtrl = {};

userCtrl.getUsers = async (req, res) => {
  if (!isAdmin(req)) {
    throw new Unauthorized();
  }
  const { page, size, search, filters, sort } = req.query.opts ?? {};
  const query = { ...filters, ...textSearch(search, USER_TEXT) };
  res.json(await User.search(null, query, size, page, sort));
};

userCtrl.getUser = async (req, res) => {
  const { id } = req.params;
  if (!isSelfOrAdmin(req, id)) {
    throw new Unauthorized();
  }
  const user = await User.findById(id);
  if (!user) {
    throw new NotFound(id, 'User');
  }
  res.json(user);
};

userCtrl.editUser = async (req, res) => {
  const { id } = req.params;
  if (!isSelfOrAdmin(req, id)) {
    throw new Unauthorized();
  }
  const user = await User.findByIdAndUpdate(id, { $set: editableFields(req) }, { new: true });
  if (!user) {
    throw new NotFound(id, 'User');
  }
  res.json({ status: 'User Updated', user });
};

userCtrl.deleteUser = async (req, res) => {
  const { id } = req.params;
  if (!isSelfOrAdmin(req, id)) {
    throw new Unauthorized();
  }
  await User.findByIdAndDelete(id);
  res.json({ status: 'User Deleted' });
};

export default userCtrl;
