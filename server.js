import http from 'http';
import dotenv from 'dotenv';
import { Server } from 'socket.io';
import app from './src/app.js';

dotenv.config();

const PORT = process.env.PORT || 4000;

const server = http.createServer(app);

// Socket.io setup
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// Store online users
const onlineUsers = new Map();

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  // User joins with their userId
  socket.on('join', (userId) => {
    onlineUsers.set(userId, socket.id);
    socket.userId = userId;
    console.log(`User ${userId} joined with socket ${socket.id}`);
  });

  // Handle sending messages
  socket.on('sendMessage', async (data) => {
    const { receiverId, content, senderId } = data;

    // Find receiver's socket
    const receiverSocketId = onlineUsers.get(receiverId);

    if (receiverSocketId) {
      // Send message to receiver in real-time
      io.to(receiverSocketId).emit('newMessage', {
        senderId,
        receiverId,
        content,
        createdAt: new Date().toISOString()
      });
    }
  });

  // Handle typing indicators
  socket.on('typing', (data) => {
    const { receiverId, isTyping } = data;
    const receiverSocketId = onlineUsers.get(receiverId);

    if (receiverSocketId) {
      io.to(receiverSocketId).emit('userTyping', {
        senderId: socket.userId,
        isTyping
      });
    }
  });

  // Handle booking status updates
  socket.on('bookingUpdate', (data) => {
    const { receiverId, bookingId, status, tutorName, studentName } = data;
    const receiverSocketId = onlineUsers.get(receiverId);

    if (receiverSocketId) {
      io.to(receiverSocketId).emit('bookingStatusChanged', {
        bookingId,
        status,
        tutorName,
        studentName,
        timestamp: new Date().toISOString()
      });
    }
  });

  // Handle video calls
  socket.on('videoCall', (data) => {
    const { receiverId, senderId, callType, offer } = data;
    const receiverSocketId = onlineUsers.get(receiverId);

    if (receiverSocketId) {
      io.to(receiverSocketId).emit('videoCall', {
        senderId,
        receiverId,
        senderName: data.senderName || 'Someone',
        callType,
        offer
      });
    }
  });

  // Handle video call answers
  socket.on('video-answer', (data) => {
    const { receiverId, senderId, answer } = data;
    const receiverSocketId = onlineUsers.get(receiverId);

    if (receiverSocketId) {
      io.to(receiverSocketId).emit('video-answer', {
        answer,
        receiverId,
        senderId
      });
    }
  });

  // Handle ICE candidates
  socket.on('iceCandidate', (data) => {
    const { receiverId, candidate } = data;
    const receiverSocketId = onlineUsers.get(receiverId);

    if (receiverSocketId) {
      io.to(receiverSocketId).emit('iceCandidate', {
        candidate,
        receiverId
      });
    }
  });

  // Handle ending video calls
  socket.on('endVideoCall', (data) => {
    const { receiverId, senderId } = data;
    const receiverSocketId = onlineUsers.get(receiverId);

    if (receiverSocketId) {
      io.to(receiverSocketId).emit('endVideoCall', {
        senderId,
        receiverId
      });
    }
  });

  // Handle disconnection
  socket.on('disconnect', () => {
    if (socket.userId) {
      onlineUsers.delete(socket.userId);
      console.log(`User ${socket.userId} disconnected`);
    }
    console.log('User disconnected:', socket.id);
  });
});

// Make io available to other modules
global.io = io;

server.listen(PORT, () => {
  console.log(`Auth server running on port ${PORT}`);
});
