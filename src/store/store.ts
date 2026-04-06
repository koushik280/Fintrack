import { configureStore } from "@reduxjs/toolkit";
import { socketMiddleware } from "./middleware/socketMiddleware";
import notificationReducer from "./slices/notificationSlice";

import authReducer from "./slices/authSlice";
import cardReducer from "./slices/cardSlice";
import transactionReducer from "./slices/transactionSlice";
import budgetReducer from "./slices/budgetSlice";
import analyticsReducer from "./slices/analyticsSlice";
import adminReducer from "./adminSlice/adminSlice";
import paymentReducer from "./slices/paymentSlice";
import userCategoryReducer from "./slices/userCategorySlice";
import adminCategoryReducer from "./adminSlice/adminCategorySlice";
import contentReducer from "./slices/contentSlice";
import adminContentReducer from "./adminSlice/adminContentSlice";
import uiReducer from "./slices/uiSlice";
import reportsUiReducer from "./slices/reportUiSlice";
import mockPaymentUiReducer from "./slices/mockPaymentUiSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    card: cardReducer,
    transactions: transactionReducer,
    budgets: budgetReducer,
    anlytics: analyticsReducer,
    admin: adminReducer,
    payment: paymentReducer,
    userCategories: userCategoryReducer,
    adminCategory: adminCategoryReducer,
    content: contentReducer,
    adminContent: adminContentReducer,
    ui: uiReducer,
    reportsUi: reportsUiReducer,
    mockPaymentUi: mockPaymentUiReducer,
    notifications: notificationReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(socketMiddleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
