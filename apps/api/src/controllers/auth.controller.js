import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import i18n from 'i18n';
import User from '../models/user.js';
import { config } from '../config.js';
import { sendEmail } from '../mailer.js';
import { HandledError } from '../errors.js';

const SALT_ROUNDS = 10;
// Nadie puede registrarse como administrador.
const SIGNUP_ROLES = ['user', 'manager'];
const authCtrl = {};

authCtrl.login = async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await bcrypt.compare(password ?? '', user.password))) {
    throw new HandledError('invalid_email', 'Invalid email or password');
  }

  // El token solo lleva lo que necesita checkUser.
  const token = jwt.sign({ user: { _id: user._id, role: user.role } }, config.jwtSecret, { expiresIn: '24h' });
  user.password = undefined;
  res.json({ user, token });
};

authCtrl.signup = async (req, res) => {
  const { _id, password, confirmPassword, ...data } = req.body;
  if (!password || password !== confirmPassword) {
    throw new HandledError('password_mismatch', 'Password mismatch');
  }
  if (!SIGNUP_ROLES.includes(data.role)) {
    throw new HandledError('invalid_role', 'Invalid role');
  }
  const user = await new User({ ...data, password: await bcrypt.hash(password, SALT_ROUNDS) }).save();
  user.password = undefined;
  res.status(201).json({ success: true, user });
};

authCtrl.forgotPassword = async (req, res) => {
  const user = await User.findOne({ email: req.body.email });
  if (!user) {
    throw new HandledError('email_not_found', 'Email not found');
  }

  const resetToken = jwt.sign({ userId: user._id }, config.jwtSecret, { expiresIn: '1h' });
  i18n.setLocale(user.lang);
  await sendEmail(
    user,
    i18n.__('passwordResetSubject'),
    i18n.__mf('passwordResetMessage', { baseUrl: config.baseUrl, token: resetToken }),
  );
  res.json({ message: 'Password reset email sent' });
};

const readResetToken = (token) => {
  try {
    return jwt.verify(token, config.jwtSecret).userId;
  } catch {
    throw new HandledError('invalid_token', 'Invalid or expired link');
  }
};

authCtrl.resetPassword = async (req, res) => {
  const { newPassword, confirmPassword } = req.body;
  const userId = readResetToken(req.params.token);
  if (!newPassword || newPassword !== confirmPassword) {
    throw new HandledError('password_mismatch', 'Password mismatch');
  }
  await User.findByIdAndUpdate(userId, { password: await bcrypt.hash(newPassword, SALT_ROUNDS) });
  res.json({ success: true, message: 'Password reset successful' });
};

export default authCtrl;
