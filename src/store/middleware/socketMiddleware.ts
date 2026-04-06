import type { Middleware } from "@reduxjs/toolkit";
import { io, Socket } from "socket.io-client";
import { addNotification } from "../slices/notificationSlice";
import { getAccessToken } from "../../services/authHelper";

let socket: Socket | null = null;

export const socketMiddleware: Middleware = (store) => (next) => (action) => {
  const typedAction = action as { type: string };
  // Connect socket when user logs in (or is fetched)
  if (
    typedAction.type === "auth/login/fulfilled" ||
    typedAction.type === "auth/adminLogin/fulfilled" ||
    typedAction.type === "auth/fetchCurrentUser/fulfilled"
  ) {
    const token = getAccessToken();
    if (token && !socket) {
      socket = io(import.meta.env.VITE_API_URL || "http://localhost:5000", {
        auth: { token },
        withCredentials: true,
      });

      socket.on("newTransaction", (data) => {
        console.log("✅ newTransaction event received in frontend", data);
        store.dispatch(
          addNotification({
            id: Date.now().toString(),
            type: "transaction",
            message: `New transaction: ${data.user.name} - ${data.transaction.description} ($${data.transaction.amount})`,
            data,
            timestamp: new Date().toISOString(),
            read: false,
          }),
        );
      });

      socket.on("budgetAlert", (data) => {
        store.dispatch(
          addNotification({
            id: Date.now().toString(),
            type: "budget",
            message: data.message,
            data,
            timestamp: new Date().toISOString(),
            read: false,
          }),
        );
      });

      socket.on("connect", () => console.log("Socket connected"));
      socket.onAny((event, ...args) => {
        console.log(`📡 Any socket event: ${event}`, args);
      });
      socket.on("disconnect", () => console.log("Socket disconnected"));
    }
  }

  // Disconnect socket on logout
  if (typedAction.type === "auth/logout/fulfilled") {
    if (socket) {
      socket.disconnect();
      socket = null;
    }
  }

  return next(action);
};
