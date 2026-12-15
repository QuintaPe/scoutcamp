import path from 'node:path';
import express from 'express';
import morgan from 'morgan';
import cors from 'cors';
import i18n from 'i18n';
import qs from 'qs';

import { config } from './config.js';
import { connectDatabase } from './database.js';
import { verifyMailer } from './mailer.js';
import { userRouter } from './routes/user.routes.js';
import { conversationRouter } from './routes/conversation.routes.js';
import { campingRouter } from './routes/camping.routes.js';
import { documentRouter } from './routes/document.routes.js';
import { authRouter } from './routes/auth.routes.js';
import { authMiddleware, errorsMiddleware, checkUser } from './middlewares/middlewares.js';

i18n.configure({
  locales: ['es', 'en', 'fr', 'de'],
  directory: path.join(import.meta.dirname, 'i18n'),
  defaultLocale: 'es',
  updateFiles: false,
});

const app = express();

// Los valores de la query string llegan como JSON (p. ej. opts={"page":0}).
app.set('query parser', (str) =>
  qs.parse(str, {
    decoder(value, defaultDecoder, charset, type) {
      const decoded = defaultDecoder(value);
      if (type !== 'value') return decoded;
      try {
        return JSON.parse(decoded);
      } catch {
        return decoded;
      }
    },
  }),
);

app.use(cors({ origin: config.corsOrigins, credentials: true }));
app.use(i18n.init);
app.use(morgan('dev'));
app.use(express.json());
app.use(checkUser);

app.use('/api/v1/users', authMiddleware, userRouter);
app.use('/api/v1/conversations', authMiddleware, conversationRouter);
app.use('/api/v1/campings', campingRouter);
app.use('/api/v1/documents', documentRouter);
app.use('/api/v1/', authRouter);

app.use(errorsMiddleware);

await connectDatabase();
verifyMailer();
app.listen(config.port, () => console.log('Server on port', config.port));
