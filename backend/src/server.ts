import http from 'http';
import { Server } from 'socket.io';
import app from './app';
import { env } from './config/env';
import prisma from './config/prisma';

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: env.CLIENT_URL,
    methods: ['GET', 'POST'],
  },
});

import { verifyToken } from './utils/jwt';

// Middleware to authenticate socket connections
io.use((socket, next) => {
  const token = socket.handshake.auth.token;
  if (!token) {
    return next(new Error('Authentication error'));
  }
  try {
    const decoded = verifyToken(token) as any;
    socket.data.user = decoded;
    next();
  } catch (err) {
    next(new Error('Authentication error'));
  }
});

io.on('connection', (socket) => {
  console.log('Client connected:', socket.id, 'User:', socket.data.user?.id);

  // Faculty can join a 'faculty' room to receive live alerts
  if (socket.data.user?.role === 'FACULTY' || socket.data.user?.role === 'ADMIN') {
    socket.join('faculty');
  }

  socket.on('violation', async (data) => {
    // Expected data: { attemptId, type, metadata, timestamp }
    console.log(`Violation detected for attempt ${data.attemptId}: ${data.type}`);
    
    // Broadcast to faculty room
    io.to('faculty').emit('live_alert', {
      ...data,
      studentId: socket.data.user.id,
      studentName: socket.data.user.name || 'Student',
    });

    // TODO: Save violation to database using Prisma
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

const PORT = env.PORT || 5000;

async function startServer() {
  try {
    await prisma.$connect();
    console.log('✅ Database connected successfully');
    
    server.listen(PORT, () => {
      console.log(`🚀 Server running in ${env.NODE_ENV} mode on port ${PORT}`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

startServer();
