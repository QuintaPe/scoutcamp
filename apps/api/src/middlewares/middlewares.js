import jwt from 'jsonwebtoken';
import { config } from '../config.js';
import { HandledError, Unauthorized } from '../errors.js';

const publicPaths = ['/api/v1/login', '/api/v1/signup'];

// Lee el token si lo hay y deja el usuario en req.user.
export const checkUser = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token || publicPaths.includes(req.path)) {
    return next();
  }
  try {
    req.user = jwt.verify(token, config.jwtSecret).user;
    next();
  } catch (err) {
    next(new HandledError(err.name, err.message));
  }
};

export const authMiddleware = (req, res, next) => {
  next(req.user?._id ? undefined : new Unauthorized());
};

// eslint-disable-next-line no-unused-vars
export function errorsMiddleware(err, req, res, next) {
  let error = err;
  if (error?.name === 'ValidationError' && error.errors) {
    const first = Object.values(error.errors)[0];
    error = new HandledError(first.message.toLowerCase().replace(/ /g, '_'), first.message, 422);
  } else if (error?.name === 'MulterError') {
    error = new HandledError(error.code.toLowerCase(), error.message, 413);
  } else if (!(error instanceof HandledError) && (error?.status ?? error?.statusCode) < 500) {
    // Errores de Express o body-parser (JSON mal formado, etc.).
    error = new HandledError(error.type ?? error.name, error.message, error.status ?? error.statusCode);
  } else if (!(error instanceof HandledError) || error.statusCode >= 600) {
    console.error(error);
    error = new HandledError('internal_server_error', 'Internal Server Error', 500);
  }
  res.status(error.statusCode).json(error);
}
