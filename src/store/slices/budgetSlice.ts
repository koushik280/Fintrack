import { createSlice, createAsyncThunk, type PayloadAction } from "@reduxjs/toolkit";
import { isAxiosError } from "axios";
import axiosInstance from "../../api/axiosInstance";
import type { Budget } from "../../types/interfaces/inteface";
import type { BudgetState } from "../../types/interfaces/budgateInterface";

const initialState: BudgetState = {
  budgets: [],
  loading: false,
  error: null,
  ui: {
    openDialog: false,
    editingBudget: null,
  },
};

const getErrorMessage = (error: unknown): string => {
  if (isAxiosError(error) && error.response?.data?.message) {
    return error.response.data.message;
  }
  return "An unexpected error occurred";
};

// Fetch all budgets
export const fetchBudgets = createAsyncThunk<
  Budget[],
  void,
  { rejectValue: string }
>("budgets/fetchAll", async (_, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get("/budgets");
    return response.data;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

// Create budget
export const createBudget = createAsyncThunk<
  Budget,
  Omit<Budget, "_id" | "user" | "createdAt" | "updatedAt" | "spent">,
  { rejectValue: string }
>("budgets/create", async (budgetData, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post("/budgets", budgetData);
    return response.data;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

// Update budget
export const updateBudget = createAsyncThunk<
  Budget,
  { id: string; data: Partial<Budget> },
  { rejectValue: string }
>("budgets/update", async ({ id, data }, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.put(`/budgets/${id}`, data);
    return response.data;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

// Delete budget
export const deleteBudget = createAsyncThunk<
  string,
  string,
  { rejectValue: string }
>("budgets/delete", async (id, { rejectWithValue }) => {
  try {
    await axiosInstance.delete(`/budgets/${id}`);
    return id;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

const budgetSlice = createSlice({
  name: "budgets",
  initialState,
  reducers: {
    clearBudgetError: (state) => {
      state.error = null;
    },
    openBudgetDialog: (state, action:PayloadAction<Budget|undefined>) => {
      state.ui.openDialog = true;
      state.ui.editingBudget = action.payload||null;
    },
    closeBudgetDialog: (state) => {
      state.ui.openDialog = false;
      state.ui.editingBudget = null;
    },

  },
  extraReducers: (builder) => {
    builder
      // fetchBudgets
      .addCase(fetchBudgets.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchBudgets.fulfilled, (state, action) => {
        state.loading = false;
        state.budgets = action.payload;
      })
      .addCase(fetchBudgets.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Failed to fetch budgets";
      })
      // createBudget
      .addCase(createBudget.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createBudget.fulfilled, (state, action) => {
        state.loading = false;
        state.budgets.push(action.payload);
      })
      .addCase(createBudget.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Failed to create budget";
      })
      // updateBudget
      .addCase(updateBudget.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateBudget.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.budgets.findIndex(
          (b) => b._id === action.payload._id,
        );
        if (index !== -1) state.budgets[index] = action.payload;
      })
      .addCase(updateBudget.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Failed to update budget";
      })
      // deleteBudget
      .addCase(deleteBudget.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteBudget.fulfilled, (state, action) => {
        state.loading = false;
        state.budgets = state.budgets.filter((b) => b._id !== action.payload);
      })
      .addCase(deleteBudget.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Failed to delete budget";
      });
  },
});

export const { clearBudgetError, openBudgetDialog, closeBudgetDialog } = budgetSlice.actions;
export default budgetSlice.reducer;
