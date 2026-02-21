import { io, Socket } from 'socket.io-client';
import { storage } from '../utils/storage';

const SOCKET_URL = process.env.EXPO_PUBLIC_API_URL?.replace('/api', '') || 'http://localhost:3000';

let socket: Socket | null = null;

export const socketService = {
  async connect(): Promise<Socket> {
    if (socket?.connected) return socket;

    const token = await storage.getAccessToken();

    socket = io(SOCKET_URL, {
      auth: { token },
      transports: ['websocket', 'polling'],
      autoConnect: true,
    });

    socket.on('connect', () => {
      console.log('Socket connected');
    });

    socket.on('disconnect', (reason) => {
      console.log('Socket disconnected:', reason);
    });

    socket.on('connect_error', (error) => {
      console.error('Socket connection error:', error.message);
    });

    return socket;
  },

  disconnect(): void {
    if (socket) {
      socket.disconnect();
      socket = null;
    }
  },

  getSocket(): Socket | null {
    return socket;
  },

  joinTask(taskId: string): void {
    socket?.emit('join_task', taskId);
  },

  leaveTask(taskId: string): void {
    socket?.emit('leave_task', taskId);
  },

  sendMessage(taskId: string, content: string): void {
    socket?.emit('send_message', { task_id: taskId, content });
  },

  sendTyping(taskId: string): void {
    socket?.emit('typing', { task_id: taskId });
  },

  onNewMessage(callback: (message: unknown) => void): void {
    socket?.on('new_message', callback);
  },

  onBidReceived(callback: (bid: unknown) => void): void {
    socket?.on('bid_received', callback);
  },

  onBidUpdated(callback: (bid: unknown) => void): void {
    socket?.on('bid_updated', callback);
  },

  onTaskUpdated(callback: (task: unknown) => void): void {
    socket?.on('task_updated', callback);
  },

  onNotification(callback: (notification: unknown) => void): void {
    socket?.on('notification', callback);
  },

  onTyping(callback: (data: { task_id: string; user_id: string }) => void): void {
    socket?.on('typing', callback);
  },

  offNewMessage(): void {
    socket?.off('new_message');
  },

  offTyping(): void {
    socket?.off('typing');
  },
};
