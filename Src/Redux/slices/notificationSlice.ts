import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface NotificationItem {
  id: string;
  type: string;
  title: string;
  message: string;
  timestamp: string;
  isRead: boolean;
  data?: any;
  status?: 'accepted' | 'rejected';
}

interface NotificationState {
  notifications: NotificationItem[];
  unreadCount: number;
}

const initialState: NotificationState = {
  notifications: [],
  unreadCount: 0,
};

const notificationSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    addNotification: (state, action: PayloadAction<Omit<NotificationItem, 'id' | 'timestamp' | 'isRead'>>) => {
      const newNotif: NotificationItem = {
        ...action.payload,
        id: Date.now().toString() + Math.random().toString(36).substring(7),
        timestamp: new Date().toISOString(),
        isRead: false,
      };
      state.notifications.unshift(newNotif);
      state.unreadCount += 1;
    },
    markAsRead: (state, action: PayloadAction<string>) => {
      const notif = state.notifications.find(n => n.id === action.payload);
      if (notif && !notif.isRead) {
        notif.isRead = true;
        state.unreadCount -= 1;
      }
    },
    markAllAsRead: (state) => {
      state.notifications.forEach(n => n.isRead = true);
      state.unreadCount = 0;
    },
    clearNotifications: (state) => {
      state.notifications = [];
      state.unreadCount = 0;
    },
    setNotificationStatus: (state, action: PayloadAction<{ id: string; status: 'accepted' | 'rejected' }>) => {
      const notif = state.notifications.find(n => n.id === action.payload.id);
      if (notif) {
        notif.status = action.payload.status;
        if (!notif.isRead) {
          notif.isRead = true;
          state.unreadCount = Math.max(0, state.unreadCount - 1);
        }
      }
    }
  },
});

export const { addNotification, markAsRead, markAllAsRead, clearNotifications, setNotificationStatus } = notificationSlice.actions;
export default notificationSlice.reducer;
