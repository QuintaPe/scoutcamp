import { randomUUID } from 'crypto';
import { createReadStream } from 'fs';
import { access, mkdir, statfs, writeFile } from 'fs/promises';
import path from 'path';
import { config } from '../config.js';
import { HandledError } from '../errors.js';

// Espacio que se deja libre: el disco lo comparten la API y otros programas.
const MIN_FREE_BYTES = 500 * 1024 * 1024;

// basename: un nombre guardado en la base de datos nunca sale de la carpeta.
const fullPath = (name) => path.join(config.documentsDir, path.basename(name));

/** Guarda el archivo en el disco y devuelve el nombre con el que se recupera. */
export async function saveFile(buffer) {
  await mkdir(config.documentsDir, { recursive: true });
  const { bavail, bsize } = await statfs(config.documentsDir);
  if (bavail * bsize < MIN_FREE_BYTES + buffer.length) {
    throw new HandledError('storage_full', 'Storage full', 507);
  }
  const name = randomUUID();
  await writeFile(fullPath(name), buffer);
  return name;
}

/** Contenido del archivo, o null si no está. */
export async function openFile(name) {
  try {
    await access(fullPath(name));
  } catch {
    return null;
  }
  return createReadStream(fullPath(name));
}
