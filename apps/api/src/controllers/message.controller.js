import Conversation from '../models/conversation.js';
import Message from '../models/message.js';
import Camping from '../models/camping.js';
import { HandledError, NotFound, Unauthorized } from '../errors.js';

const isAdmin = (req) => req.user.role === 'admin';

const assertCampingOwner = async (campingId, userId) => {
  const camping = await Camping.findById(campingId);
  if (!camping?.owner.equals(userId)) {
    throw new Unauthorized();
  }
};

// Devuelve el id con el que participa el usuario (el suyo o el del
// campamento que gestiona), o null si no participa.
const participantIdFor = async (conversation, userId) => {
  for (const { type, id } of conversation.participants) {
    const participantId = id?._id ?? id;
    if (type === 'Camping') {
      const camping = await Camping.findById(participantId);
      if (camping?.owner?.equals(userId)) return camping._id;
    } else if (participantId?.equals(userId)) {
      return participantId;
    }
  }
  return null;
};

const findConversationFor = async (req, populate) => {
  const query = Conversation.findById(req.params.id);
  const conversation = await (populate ? query.populate(populate) : query);
  if (!conversation) {
    throw new NotFound(req.params.id, 'Conversation');
  }
  const participant = await participantIdFor(conversation, req.user._id);
  if (!participant && !isAdmin(req)) {
    throw new Unauthorized();
  }
  return { conversation, participant };
};

const messagesCtrl = {};

messagesCtrl.createConversation = async (req, res) => {
  const { type, id, camping } = req.body;
  const participants = [{ type, id }];

  if (camping) {
    await assertCampingOwner(camping, req.user._id);
    participants.push({ type: 'Camping', id: camping });
  } else {
    // Los mensajes del admin van a nombre de la administración (id null).
    participants.push({ type: 'User', id: isAdmin(req) ? null : req.user._id });
  }

  const existing = await Conversation.findOne({
    $and: participants.map((p) => ({ 'participants.id': p.id })),
  });
  if (existing) {
    return res.json(existing);
  }
  res.status(201).json(await new Conversation({ participants }).save());
};

messagesCtrl.getConversations = async (req, res) => {
  const { type, id, opts = {} } = req.query;
  const { page, size, filters = {}, sort } = opts;

  if (type === 'Camping') {
    await assertCampingOwner(id, req.user._id);
  } else if (id !== String(req.user._id) && !isAdmin(req)) {
    throw new Unauthorized();
  }

  const conversations = await Conversation.search(
    null, { ...filters, 'participants.id': id }, size, page, sort, ['participants.id', 'lastMessage'],
  );
  res.json(conversations);
};

messagesCtrl.getConversation = async (req, res) => {
  const { conversation, participant } = await findConversationFor(req, 'participants.id');
  const messages = await Message.find({ conversation: conversation._id }).populate('sender').sort('-createdAt');

  if (conversation.status !== 'pending') {
    conversation.lastMessageSeen.set(isAdmin(req) ? 'admin' : String(req.user._id), new Date());
    await conversation.save();
  }

  res.json({ conversation: { ...conversation.toObject(), participant }, messages });
};

messagesCtrl.sendMessage = async (req, res) => {
  const { subject, message } = req.body;
  const { conversation } = await findConversationFor(req);

  if (conversation.status === 'pending') {
    if (!subject) {
      throw new HandledError('undefined_subject', 'Undefined subject');
    }
    conversation.subject = subject;
  }
  if (!message) {
    throw new HandledError('undefined_message', 'Undefined message');
  }

  const newMessage = await new Message({ conversation, sender: req.user._id, message }).save();

  conversation.lastMessage = newMessage._id;
  conversation.status = 'opened';
  conversation.lastMessageSeen.set(isAdmin(req) ? 'admin' : String(req.user._id), new Date());
  await conversation.save();

  await newMessage.populate('sender');
  res.status(201).json(newMessage);
};

export default messagesCtrl;
