import Document from '../models/document.js';
import { HandledError, NotFound } from '../errors.js';
import { openFile, saveFile } from '../helpers/fileStore.js';

const documentController = {};

documentController.createDocument = async (req, res) => {
  if (!req.file) {
    throw new HandledError('file_required', 'File required', 422);
  }
  const { name, description = '' } = req.body;
  // Con multipart los campos llegan como texto: "false" no debe contar como true.
  const isPublic = req.body.public === true || req.body.public === 'true';
  const path = await saveFile(req.file.buffer);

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
  const file = document?.path && await openFile(document.path);
  if (!file) {
    throw new NotFound(req.params.id, 'Document');
  }
  res.type(document.type);
  file.on('error', () => res.destroy()).pipe(res);
};

export default documentController;
