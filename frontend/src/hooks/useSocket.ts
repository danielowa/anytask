import { useEffect, useRef } from 'react';
import { socketService } from '../services/socket';
import { useNotificationStore } from '../store/notificationStore';
import { Notification } from '../types';

export function useSocket() {
  const addNotification = useNotificationStore((state) => state.addNotification);
  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;

    socketService.onNotification((data) => {
      addNotification(data as Notification);
    });

    return () => {
      initialized.current = false;
    };
  }, [addNotification]);
}

export function useTaskRoom(taskId: string | undefined) {
  useEffect(() => {
    if (!taskId) return;

    socketService.joinTask(taskId);
    return () => {
      socketService.leaveTask(taskId);
    };
  }, [taskId]);
}
