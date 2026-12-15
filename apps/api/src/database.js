import mongoose from 'mongoose';
import { config } from './config.js';

// No imprimir la URI: incluye usuario y contraseña.
export async function connectDatabase() {
  const db = await mongoose.connect(config.mongodbUri);
  console.log('Mongodb is connected to', db.connection.host);
}
