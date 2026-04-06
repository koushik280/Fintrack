import {
  createSlice,
  createAsyncThunk,
  type PayloadAction,
} from "@reduxjs/toolkit";
import axios from "axios";
import axiosInstance from "../../api/axiosInstance";
import type { Transaction } from "../../types/interfaces/inteface";
import type {
  TransactionFilters,
  TransactionState,
} from "../../types/interfaces/transactionsInterface";
//import type { TransactionFilters } from "../../types/type/transactionsFilter";
import { getErrorMessage } from "../../services/axiosError";

const initialState: TransactionState = {
  transactions: [],
  loading: false,
  error: null,
  pagination: {
    total: 0,
    page: 1,
    pages: 1,
    limit: 10,
  },
  filters: {
    type: undefined,
    category: undefined,
    startDate: undefined,
    endDate: undefined,
    cardId: undefined,
    search: "",
    sortBy: "date",
    sortOrder: "desc",
  },
  ui: {
    openDialog: false,
    editingTransaction: null,
    openUploadDialog: false,
    uploadFile: null,
    uploadLoading: false,
    uploadError: null,
    uploadSuccess: null,
  },
};

// const getErrorMessage = (error: unknown): string => {
//   if (isAxiosError(error) && error.response?.data?.message) {
//     return error.response.data.message;
//   }
//   return "An unexpected error occurred";
// };

// Fetch all transactions (with optional filters)
export const fetchTransactions = createAsyncThunk<
  {
    transactions: Transaction[];
    total: number;
    page: number;
    pages: number;
  },
  {
    page?: number;
    limit?: number;
    search?: string;
    sortBy?: string;
    sortOrder?: "asc" | "desc";
    startDate?: string;
    endDate?: string;
    category?: string;
    type?: "income" | "expense";
    cardId?: string;
  },
  { rejectValue: string }
>("transactions/fetchAll", async (params, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get("/transactions", { params });
    // Backend returns { transactions, total, page, pages }
    return response.data;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

// Create transaction
export const createTransaction = createAsyncThunk<
  Transaction,
  Omit<Transaction, "_id" | "user" | "createdAt" | "updatedAt">,
  { rejectValue: string }
>("transactions/create", async (transactionData, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post("/transactions", transactionData);
    return response.data;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

// Update transaction
export const updateTransaction = createAsyncThunk<
  Transaction,
  { id: string; data: Partial<Transaction> },
  { rejectValue: string }
>("transactions/update", async ({ id, data }, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.put(`/transactions/${id}`, data);
    console.log(response);
    return response.data;
  } catch (error) {
    console.log(error);
    return rejectWithValue(getErrorMessage(error));
  }
});

// Delete transaction
export const deleteTransaction = createAsyncThunk<
  string,
  string,
  { rejectValue: string }
>("transactions/delete", async (id, { rejectWithValue }) => {
  try {
    await axiosInstance.delete(`/transactions/${id}`);
    return id;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

//Import Transaction
export const importTransactions = createAsyncThunk(
  "transactions/import",
  async (file: File, { rejectWithValue }) => {
    const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
    const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;
    const cloudinaryUrl = `https://api.cloudinary.com/v1_1/${cloudName}/upload`;

    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", uploadPreset);

    try {
      // Step 1: Upload to Cloudinary
      const cloudinaryResponse = await axios.post(cloudinaryUrl, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      const fileUrl = cloudinaryResponse.data.secure_url;

      // Step 2: Send URL to your backend
      const backendResponse = await axiosInstance.post("/transactions/import", {
        fileUrl,
      });
      return backendResponse.data;
    } catch (error) {
      return rejectWithValue(
        //error.response?.data?.message || "Upload failed"
        getErrorMessage(error),
      );
    }
  },
);

const transactionSlice = createSlice({
  name: "transactions",
  initialState,
  reducers: {
    clearTransactionError: (state) => {
      state.error = null;
    },
    // Open dialog with optional transaction to edit
    openTransactionDialog: (
      state,
      action: { payload: Transaction | undefined },
    ): void => {
      state.ui.openDialog = true;
      state.ui.editingTransaction = action.payload || null;
    },
    // Close dialog
    closeTransactionDialog: (state): void => {
      state.ui.openDialog = false;
      state.ui.editingTransaction = null;
    },
    openUploadingDialog: (state) => {
      state.ui.openUploadDialog = true;
    },
    closeUploadDialog: (state) => {
      state.ui.openUploadDialog = false;
      state.ui.uploadFile = null;
      state.ui.uploadError = null;
      state.ui.uploadSuccess = null;
    },
    setUploadFile: (state, action: PayloadAction<File>) => {
      state.ui.uploadFile = action.payload;
      state.ui.uploadError = null;
      state.ui.uploadSuccess = null;
    },
    setUploadStatus: (
      state,
      action: PayloadAction<{
        loading?: boolean;
        error?: string;
        success?: string;
      }>,
    ) => {
      if (action.payload.loading !== undefined)
        state.ui.uploadLoading = action.payload.loading;
      if (action.payload.error !== undefined)
        state.ui.uploadError = action.payload.error;
      if (action.payload.success !== undefined)
        state.ui.uploadSuccess = action.payload.success;
    },
    setTransactionFilters: (
      state,
      action: PayloadAction<Partial<TransactionFilters>>,
    ) => {
      state.filters = { ...state.filters, ...action.payload };
      // When filters change, we need to go back to page 1
      state.pagination.page = 1;
    },
    // ✅ NEW: Update current page
    setPage: (state, action: PayloadAction<number>) => {
      state.pagination.page = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // fetchTransactions
      .addCase(fetchTransactions.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTransactions.fulfilled, (state, action) => {
        state.loading = false;
        state.transactions = action.payload.transactions;
        state.pagination.total = action.payload.total;
        state.pagination.page = action.payload.page;
        state.pagination.pages = action.payload.pages;
      })
      .addCase(fetchTransactions.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Failed to fetch transactions";
      })
      // createTransaction
      .addCase(createTransaction.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createTransaction.fulfilled, (state, action) => {
        state.loading = false;
        state.transactions.push(action.payload);
      })
      .addCase(createTransaction.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Failed to create transaction";
      })
      // updateTransaction
      .addCase(updateTransaction.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateTransaction.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(updateTransaction.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Failed to update transaction";
      })
      // deleteTransaction
      .addCase(deleteTransaction.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteTransaction.fulfilled, (state, action) => {
        state.loading = false;
        state.transactions = state.transactions.filter(
          (t) => t._id !== action.payload,
        );
      })
      .addCase(deleteTransaction.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Failed to delete transaction";
      })
      .addCase(importTransactions.pending, (state) => {
        state.ui.uploadLoading = true;
        state.ui.uploadError = null;
        state.ui.uploadSuccess = null;
      })
      .addCase(importTransactions.fulfilled, (state, action) => {
        state.ui.uploadLoading = false;
        state.ui.uploadSuccess = action.payload.message;
        state.ui.uploadFile = null; // clear file after upload
      })
      .addCase(importTransactions.rejected, (state, action) => {
        state.ui.uploadLoading = false;
        state.ui.uploadError = action.payload as string;
      });
  },
});

export const {
  clearTransactionError,
  openTransactionDialog,
  closeTransactionDialog,
  openUploadingDialog,
  closeUploadDialog,
  setUploadFile,
  setUploadStatus,
  setTransactionFilters,
  setPage,
} = transactionSlice.actions;
export default transactionSlice.reducer;
