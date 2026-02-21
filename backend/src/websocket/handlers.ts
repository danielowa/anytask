import { Server, Socket } from 'socket.io';
import { messageService } from '../services/message.service';

export const handleConnection = (io: Server, socket: Socket) => {
  const userId = socket.data.userId;
  console.log(`User connected: ${userId}`);

  // Join user's personal room for direct notifications
  socket.join(`user:${userId}`);

  // Join a task room for real-time messaging
  socket.on('join_task', (taskId: string) => {
    if (typeof taskId !== 'string' || !taskId) return;
    socket.join(`task:${taskId}`);
  });

  // Leave a task room
  socket.on('leave_task', (taskId: string) => {
    if (typeof taskId !== 'string' || !taskId) return;
    socket.leave(`task:${taskId}`);
  });

  // Handle sending a message - persist to database then broadcast
  socket.on('send_message', async (data: { taskId: string; content: string; receiverId: string }) => {
    if (!data.taskId || !data.content || !data.receiverId) return;
    if (typeof data.content !== 'string' || data.content.trim().length === 0) return;

    try {
      const message = await messageService.send(data.taskId, userId, data.receiverId, data.content.trim());

      // Emit to the task room
      io.to(`task:${data.taskId}`).emit('new_message', {
        id: message.id,
        taskId: data.taskId,
        senderId: userId,
        content: message.content,
        createdAt: message.createdAt.toISOString(),
        sender: message.sender,
      });

      // Also notify the receiver directly
      io.to(`user:${data.receiverId}`).emit('notification', {
        type: 'message',
        title: 'New message',
        taskId: data.taskId,
        senderId: userId,
      });
    } catch (err) {
      socket.emit('error', { message: 'Failed to send message' });
    }
  });

  // Typing indicator
  socket.on('typing', (data: { taskId: string }) => {
    if (!data.taskId) return;
    socket.to(`task:${data.taskId}`).emit('typing', {
      userId,
      taskId: data.taskId,
    });
  });

  socket.on('disconnect', () => {
    console.log(`User disconnected: ${userId}`);
  });
};
