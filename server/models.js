const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  avatar: { type: String, default: 'https://picsum.photos/200' },
  status: { type: String, default: 'Available' },
  about: { type: String, default: 'Hey there! I am using Nexus Chat.' },
  phoneNumber: { type: String },
  isBlocked: { type: Boolean, default: false },
  isAdmin: { type: Boolean, default: false }
}, { timestamps: true });

const MessageSchema = new mongoose.Schema({
  text: { type: String, required: true },
  senderId: { type: String, required: true }, // User ID
  chatId: { type: String, required: true },
  status: { type: String, enum: ['sent', 'delivered', 'read'], default: 'sent' },
  timestamp: { type: Date, default: Date.now },
  isOwn: { type: Boolean, default: false } // This is relative, calculated on fetch usually, but stored for simplicity in this context if single user view
});

const ChatSchema = new mongoose.Schema({
  participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  lastMessage: { type: mongoose.Schema.Types.ObjectId, ref: 'Message' },
  unreadCount: { type: Number, default: 0 },
  isAi: { type: Boolean, default: false },
  updatedAt: { type: Date, default: Date.now }
});

const CallLogSchema = new mongoose.Schema({
  type: { type: String, enum: ['voice', 'video'], required: true },
  participants: [{ type: String }], // Storing Names for simplicity
  startTime: { type: Date, default: Date.now },
  durationSeconds: { type: Number, default: 0 },
  status: { type: String, enum: ['ongoing', 'completed', 'missed'], default: 'ongoing' }
});

module.exports = {
  User: mongoose.model('User', UserSchema),
  Message: mongoose.model('Message', MessageSchema),
  Chat: mongoose.model('Chat', ChatSchema),
  CallLog: mongoose.model('CallLog', CallLogSchema)
};