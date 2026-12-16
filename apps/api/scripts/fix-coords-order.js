// Pasa las coordenadas guardadas de [latitud, longitud] a [longitud, latitud], el orden de GeoJSON.
//   npm run fix:coords             enseña qué cambiaría, sin tocar nada
//   npm run fix:coords -- --apply  lo aplica
// Queda anotado en la colección `migrations`: una segunda vez no hace nada.
import mongoose from 'mongoose';
import { connectDatabase } from '../src/database.js';

const ID = 'camping-coords-lng-lat';

export async function fixCoordsOrder({ apply = false } = {}) {
  const { db } = mongoose.connection;
  const campings = db.collection('campings');
  const migrations = db.collection('migrations');

  if (await migrations.findOne({ _id: ID })) {
    return { done: true, items: [] };
  }
  const items = await campings
    .find({ 'location.coords.coordinates': { $size: 2 } }, { projection: { name: 1, 'location.coords': 1 } })
    .toArray();

  if (apply) {
    await mongoose.connection.transaction(async (session) => {
      // Lo primero: si se lanza dos veces a la vez, la segunda falla aquí.
      await migrations.insertOne({ _id: ID, at: new Date() }, { session });
      await campings.updateMany(
        { 'location.coords.coordinates': { $size: 2 } },
        [{ $set: { 'location.coords.coordinates': { $reverseArray: '$location.coords.coordinates' } } }],
        { session },
      );
    });
  }
  return { done: false, items };
}

if (import.meta.main) {
  const apply = process.argv.includes('--apply');
  await connectDatabase();
  const { done, items } = await fixCoordsOrder({ apply });
  if (done) {
    console.log('Ya estaba aplicado: no se ha cambiado nada.');
  } else {
    for (const { name, location } of items) {
      const [lat, lng] = location.coords.coordinates;
      console.log(`${name}: [${lat}, ${lng}] → [${lng}, ${lat}]`);
    }
    console.log(apply ? `${items.length} campamentos corregidos.` : `${items.length} por corregir. Añade -- --apply para aplicarlo.`);
  }
  await mongoose.disconnect();
}
