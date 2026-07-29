import { create } from 'zustand';
import { io, Socket } from 'socket.io-client';

interface SocketState {
  socket: Socket | null;
  connect: (token: string) => void;
  disconnect: () => void;
  emitViolation: (attemptId: string, type: string, metadata?: any) => void;
}

export const useSocketStore = create<SocketState>((set, get) => ({
  socket: null,
  connect: (token) => {
    if (get().socket) return;
    
    const socket = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000', {
      auth: { token },
    });
    
    socket.on('connect', () => {
      console.log('Socket connected');
    });

    set({ socket });
  },
  disconnect: () => {
    const { socket } = get();
    if (socket) {
      socket.disconnect();
      set({ socket: null });
    }
  },
  emitViolation: (attemptId, type, metadata) => {
    const { socket } = get();
    if (socket) {
      socket.emit('violation', { attemptId, type, metadata, timestamp: new Date() });
    }
  }
}));
