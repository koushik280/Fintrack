import {
  createAsyncThunk,
  createSlice,
  type PayloadAction,
} from "@reduxjs/toolkit";
import axiosInstance from "../../api/axiosInstance";
import {
  type FlaggedTransactionResponse,
  type AdminState,
  type DashboardStats,
  type Transaction,
} from "../../types/admin/adminInterface";
import type { AuditLog, User } from "../../types/admin/adminInterface";
import { getErrorMessage } from "../../services/axiosError";

const initialState: AdminState = {
  dashboardStats: null,
  users: [],
  userDetails: null,
  transactions: [],
  usersTotal: 0,
  usersPage: 1,
  usersPages: 1,
  transactionsTotal: 0,
  transactionsPage: 1,
  transactionsPages: 1,
  transactionFilters: {
    type: "",
    mode: "",
    startDate: "",
    endDate: "",
    page: 1,
    limit: 20,
  },
  categorySpending: [],

  auditLogs: [],
  auditLogsTotal: 0,
  auditLogsPage: 1,
  auditLogsPages: 1,
  auditLogFilters: {
    page: 1,
    limit: 20,
    startDate: "",
    endDate: "",
  },

  ui: {
    blockUserDialogOpen: false,
    blockingUser: null,
    blockReason: "",
    flagTransactionDialogOpen: false,
    flaggingTransaction: null,
    flagReason: "",
    userDetailsDialogOpen: false,
    viewingUser: null,
  },
  loading: false,
  error: null,
  monthlyTrend: [],
};

// const getErrorMessage = (error: any): string => {
//   return error.response?.data?.message || "An unexpected error occurred";
// };

// ----- Thunks -----

//dashboard stats
export const fetchDashboardStats = createAsyncThunk<
  DashboardStats,
  void,
  { rejectValue: string }
>("admin/fetchDashboardStats", async (_, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get("/admin/dashboard");
    return response.data;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

//user
export const fetchUsers = createAsyncThunk<
  { users: User[]; total: number; page: number; pages: number },
  { page?: number; limit?: number; search?: string },
  { rejectValue: string }
>("admin/fetchUsers", async (params, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get("/admin/users", { params });
    return response.data;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

export const fetchUserDetails = createAsyncThunk<
  {
    user: User;
    totalIncome: number;
    totalExpense: number;
    recentTransactions: Transaction[];
  },
  string,
  { rejectValue: string }
>("admin/fetchUserDetails", async (userId, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get(`/admin/users/${userId}`);
    return response.data;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

export const toggleBlockUser = createAsyncThunk<
  { message: string; user: User },
  { userId: string; block: boolean; reason?: string },
  { rejectValue: string }
>(
  "admin/toggleBlockUser",
  async ({ userId, block, reason }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.patch(
        `/admin/users/${userId}/block`,
        { block, reason },
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

//transaction
export const fetchTransactions = createAsyncThunk<
  { transactions: Transaction[]; total: number; page: number; pages: number },
  {
    page?: number;
    limit?: number;
    type?: string;
    mode?: string;
    startDate?: string;
    endDate?: string;
  },
  { rejectValue: string }
>("admin/fetchTransactions", async (params, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get("/admin/transactions", { params });
    return response.data;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});
export const flagTransaction = createAsyncThunk<
  FlaggedTransactionResponse,
  { transactionId: string; reason?: string },
  { rejectValue: string }
>(
  "admin/flagTransaction",
  async ({ transactionId, reason }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.patch(
        `/admin/transactions/${transactionId}/flag`,
        { reason },
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

export const fetchAdminMonthlyTrend = createAsyncThunk<
  Array<{ month: string; income: number; expenses: number }>,
  void,
  { rejectValue: string }
>("admin/fetchMonthlyTrend", async (_, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get("/admin/analytics/monthly");
    return response.data;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

export const fetchCategorySpending = createAsyncThunk<
  Array<{ name: string; value: number }>,
  void,
  { rejectValue: string }
>("admin/fetchCategorySpending", async (_, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get("/admin/analytics/categories");
    return response.data;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

export const fetchAuditLogs = createAsyncThunk<
  { logs: AuditLog[]; total: number; page: number; pages: number },
  { page?: number },
  { rejectValue: string }
>("admin/fetchAuditLogs", async (params, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get("/admin/audit-logs", { params });
    return response.data;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

// ----- Slice with UI reducers -----

const adminSlice = createSlice({
  name: "admin",
  initialState,
  reducers: {
    clearAdminError: (state) => {
      state.error = null;
    },
    // Block user dialog
    openBlockUserDialog: (state, action: PayloadAction<User>) => {
      state.ui.blockUserDialogOpen = true;
      state.ui.blockingUser = action.payload;
      state.ui.blockReason = "";
    },
    closeBlockUserDialog: (state) => {
      state.ui.blockUserDialogOpen = false;
      state.ui.blockingUser = null;
      state.ui.blockReason = "";
    },
    setBlockReason: (state, action: PayloadAction<string>) => {
      state.ui.blockReason = action.payload;
    },
    // Flag transaction dialog
    openFlagTransactionDialog: (state, action: PayloadAction<Transaction>) => {
      state.ui.flagTransactionDialogOpen = true;
      state.ui.flaggingTransaction = action.payload;
      state.ui.flagReason = "";
    },
    closeFlagTransactionDialog: (state) => {
      state.ui.flagTransactionDialogOpen = false;
      state.ui.flaggingTransaction = null;
      state.ui.flagReason = "";
    },
    setFlagReason: (state, action: PayloadAction<string>) => {
      state.ui.flagReason = action.payload;
    },
    // User details dialog
    openUserDetailsDialog: (state, action: PayloadAction<User>) => {
      state.ui.userDetailsDialogOpen = true;
      state.ui.viewingUser = action.payload;
    },
    closeUserDetailsDialog: (state) => {
      state.ui.userDetailsDialogOpen = false;
      state.ui.viewingUser = null;
      state.userDetails = null; // clear details when closing
    },

    setTransactionFilters: (
      state,
      action: PayloadAction<Partial<AdminState["transactionFilters"]>>,
    ) => {
      state.transactionFilters = {
        ...state.transactionFilters,
        ...action.payload,
      };
    },
    openFlagAdminTransactionDialog: (
      state,
      action: PayloadAction<Transaction>,
    ) => {
      state.ui.flagTransactionDialogOpen = true;
      state.ui.flaggingTransaction = action.payload;
      state.ui.flagReason = "";
    },
    closeFlagAdminTransactionDialog: (state) => {
      state.ui.flagTransactionDialogOpen = false;
      state.ui.flaggingTransaction = null;
      state.ui.flagReason = "";
    },
    setFlagAdminReason: (state, action: PayloadAction<string>) => {
      state.ui.flagReason = action.payload;
    },

    setAuditLogFilters: (
      state,
      action: PayloadAction<Partial<AdminState["auditLogFilters"]>>,
    ) => {
      state.auditLogFilters = { ...state.auditLogFilters, ...action.payload };
    },
  },
  extraReducers: (builder) => {
    builder
      // fetchDashboardStats
      .addCase(fetchDashboardStats.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDashboardStats.fulfilled, (state, action) => {
        state.loading = false;
        state.dashboardStats = action.payload;
      })
      .addCase(fetchDashboardStats.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Failed to load dashboard";
      })
      // fetchUsers
      .addCase(fetchUsers.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.loading = false;
        state.users = action.payload.users;
        state.usersTotal = action.payload.total;
        state.usersPage = action.payload.page;
        state.usersPages = action.payload.pages;
      })
      .addCase(fetchUsers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Failed to fetch users";
      })
      // fetchUserDetails
      .addCase(fetchUserDetails.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchUserDetails.fulfilled, (state, action) => {
        state.loading = false;
        state.userDetails = action.payload;
      })
      .addCase(fetchUserDetails.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Failed to fetch user details";
      })
      // toggleBlockUser
      .addCase(toggleBlockUser.fulfilled, (state, action) => {
        // Update the user in the users list
        const index = state.users.findIndex(
          (u) => u._id === action.payload.user._id,
        );
        if (index !== -1) state.users[index] = action.payload.user;
        // Also update userDetails if open
        if (
          state.userDetails &&
          state.userDetails.user?._id === action.payload.user._id
        ) {
          state.userDetails.user = action.payload.user;
        }
        // Close dialog
        state.ui.blockUserDialogOpen = false;
        state.ui.blockingUser = null;
        state.ui.blockReason = "";
      })
      // fetchTransactions
      .addCase(fetchTransactions.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTransactions.fulfilled, (state, action) => {
        state.loading = false;
        state.transactions = action.payload.transactions;
        state.transactionsTotal = action.payload.total;
        state.transactionsPage = action.payload.page;
        state.transactionsPages = action.payload.pages;
      })
      .addCase(fetchTransactions.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Failed to fetch transactions";
      })
      // flagTransaction
      .addCase(flagTransaction.fulfilled, (state) => {
        state.ui.flagTransactionDialogOpen = false;
        state.ui.flaggingTransaction = null;
        state.ui.flagReason = "";
      })
      .addCase(fetchAdminMonthlyTrend.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAdminMonthlyTrend.fulfilled, (state, action) => {
        state.loading = false;
        state.monthlyTrend = action.payload;
      })
      .addCase(fetchAdminMonthlyTrend.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Failed to fetch monthly trend";
      })
      .addCase(fetchCategorySpending.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCategorySpending.fulfilled, (state, action) => {
        state.loading = false;
        state.categorySpending = action.payload;
      })
      .addCase(fetchCategorySpending.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Failed to fetch category spending";
      })

      .addCase(fetchAuditLogs.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAuditLogs.fulfilled, (state, action) => {
        state.loading = false;
        state.auditLogs = action.payload.logs;
        state.auditLogsTotal = action.payload.total;
        state.auditLogsPage = action.payload.page;
        state.auditLogsPages = action.payload.pages;
      })
      .addCase(fetchAuditLogs.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Failed to fetch audit logs";
      });
  },
});

export const {
  clearAdminError,
  openBlockUserDialog,
  closeBlockUserDialog,
  setBlockReason,
  openFlagTransactionDialog,
  closeFlagTransactionDialog,
  setFlagReason,
  setTransactionFilters,
  openUserDetailsDialog,
  closeUserDetailsDialog,
  openFlagAdminTransactionDialog,
  closeFlagAdminTransactionDialog,
  setFlagAdminReason,
  setAuditLogFilters,
} = adminSlice.actions;

export default adminSlice.reducer;
