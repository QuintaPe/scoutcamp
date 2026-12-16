// Configuración leída del entorno en un único sitio.
const required = (name) => {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Falta la variable de entorno ${name}`);
  }
  return value;
};

export const config = {
  port: Number(process.env.PORT ?? 3000),
  jwtSecret: required('JWT_SECRET'),
  mongodbUri: `mongodb+srv://${required('MONGODB_HOST')}/${required('MONGODB_DB')}`,
  baseUrl: process.env.BASE_URL ?? 'http://localhost:4200',
  corsOrigins: (process.env.CORS_ORIGINS ?? 'http://localhost:4200,https://scoutcamp.alejandroquintana.dev')
    .split(',')
    .map((origin) => origin.trim()),
  // Fuera de la carpeta del proyecto en producción, para que no dependa del despliegue.
  documentsDir: process.env.DOCUMENTS_DIR ?? 'uploads',
  email: {
    user: process.env.EMAIL_USER,
    password: process.env.EMAIL_PASSWORD,
  },
};
