const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
const cors = require('cors');
const { User, Chat, Message, CallLog } = require('./models');
require('dotenv').config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*", // Allow all origins for dev
    methods: ["GET", "POST"]
  }
});

app.use(cors());
app.use(express.json({ limit: '50mb' })); // Large limit for base64 images

// --- DATABASE CONNECTION ---
// Replace with your actual MongoDB connection string in .env
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/nexus_chat';
mongoose.connect(MONGO_URI)
  .then(() => console.log('✅ MongoDB Connected'))
  .catch(err => console.error('❌ MongoDB Error:', err));

// --- REST API ENDPOINTS ---

// 1. User Init / Auth (Simplified)
app.post('/api/init-user', async (req, res) => {
  try {
    const { id, name, avatar, phoneNumber } = req.body;
    let user;
    if (id === 'me') {
        // For the main user, we upsert based on phone or a fixed admin flag
        // Here we just find the first admin or create one
        user = await User.findOne({ phoneNumber });
        if (!user) {
            user = await User.create({ name, avatar, phoneNumber, isAdmin: true });
        }
    } else {
        user = await User.create({ name, avatar, phoneNumber });
    }
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/users', async (req, res) => {
    const users = await User.find();
    res.json(users);
});

app.put('/api/users/:id', async (req, res) => {
    const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(user);
});

app.post('/api/users/:id/block', async (req, res) => {
    const user = await User.findById(req.params.id);
    user.isBlocked = !user.isBlocked;
    await user.save();
    res.json(user);
});

app.delete('/api/users/:id', async (req, res) => {
    await User.findByIdAndDelete(req.params.id);
    res.json({ success: true });
});

// 2. Chats
app.get('/api/chats', async (req, res) => {
  try {
    // Fetch chats, populate participants and last message
    const chats = await Chat.find()
        .populate('participants')
        .populate('lastMessage')
        .sort({ updatedAt: -1 });
    
    // Transform for frontend
    const formattedChats = chats.map(c => {
        // Assuming the 'other' participant is not the current user (simplification)
        // In a real app, we filter out req.user.id
        const contact = c.participants[0]; 
        return {
            id: c._id,
            contact: contact || { name: 'Unknown' }, // Safe fallback
            messages: [], // Messages fetched separately or last one
            unreadCount: c.unreadCount,
            lastMessageTimestamp: c.updatedAt,
            isAi: c.isAi,
            lastMessage: c.lastMessage ? c.lastMessage.text : ''
        };
    });
    res.json(formattedChats);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/chats', async (req, res) => {
    try {
        const { contactName } = req.body;
        // Create a fake contact for now (Real app would search existing users)
        const contact = await User.create({
            name: contactName,
            avatar: `https://picsum.photos/200?random=${Math.random()}`,
            phoneNumber: `+1 555 ${Math.floor(Math.random()*10000)}`
        });
        
        const chat = await Chat.create({
            participants: [contact._id],
            updatedAt: new Date()
        });

        const populatedChat = await Chat.findById(chat._id).populate('participants');
        res.json({
            id: populatedChat._id,
            contact: populatedChat.participants[0],
            messages: [],
            unreadCount: 0,
            lastMessageTimestamp: new Date()
        });
    } catch(err) {
        res.status(500).json({ error: err.message });
    }
});

app.delete('/api/chats/:id', async (req, res) => {
    await Chat.findByIdAndDelete(req.params.id);
    await Message.deleteMany({ chatId: req.params.id });
    res.json({ success: true });
});

app.post('/api/chats/:id/clear', async (req, res) => {
    await Message.deleteMany({ chatId: req.params.id });
    res.json({ success: true });
});

// 3. Messages
app.get('/api/messages/:chatId', async (req, res) => {
    const messages = await Message.find({ chatId: req.params.chatId }).sort({ timestamp: 1 });
    // formatting
    const formatted = messages.map(m => ({
        id: m._id,
        text: m.text,
        senderId: m.senderId,
        timestamp: m.timestamp,
        status: m.status,
        isOwn: m.isOwn // Should be calculated against current user session
    }));
    res.json(formatted);
});

app.post('/api/messages', async (req, res) => {
    const { chatId, text, senderId, isOwn } = req.body;
    const message = await Message.create({ chatId, text, senderId, isOwn });
    
    await Chat.findByIdAndUpdate(chatId, { 
        lastMessage: message._id,
        updatedAt: new Date(),
        $inc: { unreadCount: isOwn ? 0 : 1 } 
    });

    // Notify via Socket
    io.to(chatId).emit('new_message', {
        ...message.toObject(),
        id: message._id
    });

    res.json(message);
});

// 4. Call Logs
app.get('/api/calls', async (req, res) => {
    const logs = await CallLog.find().sort({ startTime: -1 });
    const formatted = logs.map(l => ({
        id: l._id,
        ...l.toObject()
    }));
    res.json(formatted);
});

app.post('/api/calls', async (req, res) => {
    const log = await CallLog.create(req.body);
    res.json({ id: log._id });
});

app.put('/api/calls/:id', async (req, res) => {
    const { status, durationSeconds } = req.body;
    await CallLog.findByIdAndUpdate(req.params.id, { status, durationSeconds });
    res.json({ success: true });
});

// --- SOCKET.IO ---
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('join_chat', (chatId) => {
      socket.join(chatId);
  });

  socket.on('leave_chat', (chatId) => {
      socket.leave(chatId);
  });

  socket.on('typing', ({ chatId, isTyping }) => {
      socket.to(chatId).emit('typing_status', { chatId, isTyping });
  });

  socket.on('disconnect', () => {
      console.log('User disconnected');
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 Nexus Server running on port ${PORT}`);
});