import { Storage } from '@google-cloud/storage';
import Document from '../models/document.js';
import { HandledError, NotFound } from '../errors.js';

// Las credenciales se leen de GOOGLE_APPLICATION_CREDENTIALS (ruta al JSON
// de la cuenta de servicio).
const bucket = new Storage({ projectId: 'scoutcamp-409617' }).bucket('scoutcamp_bucket');

const documentController = {};

documentController.createDocument = async (req, res) => {
  if (!req.file) {
    throw new HandledError('file_required', 'File required', 422);
  }
  const { name, description = '' } = req.body;
  // Con multipart los campos llegan como texto: "false" no debe contar como true.
  const isPublic = req.body.public === true || req.body.public === 'true';
  const path = `${isPublic ? 'public/' : ''}${Date.now()}-${req.file.originalname}`;

  await bucket.file(path).save(req.file.buffer, { contentType: req.file.mimetype });

  const document = await new Document({
    name: name || req.file.originalname,
    description,
    public: isPublic,
    type: req.file.mimetype,
    size: req.file.size,
    path,
    owner: req.user._id,
  }).save();
  res.json(document);
};

documentController.downloadDocument = async (req, res) => {
  const document = await Document.findById(req.params.id);
  const file = document && bucket.file(document.path);
  if (!file || !(await file.exists())[0]) {
    throw new NotFound(req.params.id, 'Document');
  }
  res.type(document.type);
  file.createReadStream().on('error', () => res.destroy()).pipe(res);
};

export default documentController;
