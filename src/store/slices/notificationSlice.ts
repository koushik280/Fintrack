import {
  createSlice,
  createAsyncThunk,
  type PayloadAction,
} from "@reduxjs/toolkit";
import type { Transaction } from "../../types/interfaces/inteface";
import axiosInstance from "../../api/axiosInstance";
import { getErrorMessage } from "../../services/axiosError";

// Data for transaction notifications
interface TransactionNotificationData {
  transaction: Transaction;
  user: { name: string; email: string };
  timestamp: string;
}

// Data for budget alert notifications
interface BudgetNotificationData {
  category: string;
  budgetAmount: number;
  spent: number;
  remaining: number;
  message: string;
}

type NotificationData = TransactionNotificationData | BudgetNotificationData;

export interface Notification {
  id: string;
  type: "transaction" | "budget";
  message: string;
  data: NotificationData;
  timestamp: string;
  read: boolean;
}

// Shape of notification as returned by the backend API
interface BackendNotification {
  _id: string;
  type: "transaction" | "budget";
  title?: string;
  message: string;
  data: NotificationData;
  read: boolean;
  createdAt: string;
}

interface NotificationState {
  items: Notification[];
  unreadCount: number;
  loading: boolean;
  error: string | null;
}

const initialState: NotificationState = {
  items: [],
  unreadCount: 0,
  loading: false,
  error: null,
};

export const fetchUnreadNotifications = createAsyncThunk<
  Notification[], // return type on success
  void,
  { rejectValue: string }
>("notifications/fetchUnread", async (_, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get("/notifications/unread");
    // response.data is an array of BackendNotification
    const notifications: Notification[] = response.data.map(
      (n: BackendNotification) => ({
        id: n._id,
        type: n.type,
        message: n.message,
        data: n.data,
        timestamp: n.createdAt,
        read: n.read,
      })
    );
    return notifications;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

export const markNotificationAsRead = createAsyncThunk<
  string, // return type (notification id)
  string, // argument type
  { rejectValue: string }
>("notifications/markRead", async (id: string, { rejectWithValue }) => {
  try {
    await axiosInstance.patch(`/notifications/${id}/read`);
    return id;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

export const markAllNotificationsAsRead = createAsyncThunk<
  void,
  void,
  { rejectValue: string }
>("notifications/markAllRead", async (_, { rejectWithValue }) => {
  try {
    await axiosInstance.patch("/notifications/read-all");
    return;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

const notificationSlice = createSlice({
  name: "notifications",
  initialState,
  reducers: {
    addNotification: (state, action: PayloadAction<Notification>) => {
      state.items.unshift(action.payload);
      if (!action.payload.read) state.unreadCount++;
    },
    markAsRead: (state, action: PayloadAction<string>) => {
      const notif = state.items.find((n) => n.id === action.payload);
      if (notif && !notif.read) {
        notif.read = true;
        state.unreadCount--;
      }
    },
    markAllAsRead: (state) => {
      state.items.forEach((n) => (n.read = true));
      state.unreadCount = 0;
    },
    clearNotifications: (state) => {
      state.items = [];
      state.unreadCount = 0;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchUnreadNotifications.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchUnreadNotifications.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
        state.unreadCount = action.payload.filter((n) => !n.read).length;
      })
      .addCase(fetchUnreadNotifications.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(markNotificationAsRead.fulfilled, (state, action) => {
        const id = action.payload;
        const notif = state.items.find((n) => n.id === id);
        if (notif && !notif.read) {
          notif.read = true;
          state.unreadCount--;
        }
      })
      .addCase(markAllNotificationsAsRead.fulfilled, (state) => {
        state.items.forEach((n) => (n.read = true));
        state.unreadCount = 0;
      });
  },
});

export const {
  addNotification,
  markAsRead,
  markAllAsRead,
  clearNotifications,
} = notificationSlice.actions;
export default notificationSlice.reducer;