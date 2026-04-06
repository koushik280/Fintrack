//helper to extract error  message from API response

import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axiosInstance from "../../api/axiosInstance";
import type {
  AnalyticsState,
  CategoryData,
  MonthlyData,
  SummaryData,
} from "../../types/interfaces/analyticsInterface";

const initialState: AnalyticsState = {
  monthly: [],
  categories: [],
  netWorth: [],
  summary: null,
  loading: false,
  error: null,
};
import { getErrorMessage } from "../../services/axiosError";
// const getErrorMessage = (error: any): string => {
//   return error.response?.data?.message || "Failed to fethch analytics";
// };

//Asynk thunk for monthly analytics
export const fetchMonthlyAnalytics = createAsyncThunk<
  MonthlyData[],
  { startDate?: string; endDate?: string } | undefined,
  { rejectValue: string }
>("analytics/fetchMonthly", async (params, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get("/analytics/monthly", { params });
    return response.data;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

//Asyn thunk for category break down

export const fetchCategoryAnalytics = createAsyncThunk<
  CategoryData[],
  { startDate?: string; endDate?: string } | undefined,
  { rejectValue: string }
>("analytics/fetchCategory", async (params, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get("/analytics/categories", {
      params,
    });
    return response.data;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

//Asyn thunk for quick Summary
export const fetchSummary = createAsyncThunk<
  SummaryData,
  void,
  { rejectValue: string }
>("analytics/fetchSummary", async (_, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get("/analytics/summary");
    return response.data;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

//Asyn thunk for networth
export const fetchNetworth = createAsyncThunk<
  Array<{ month: string; netWorth: number }>,
  void,
  { rejectValue: string }
>("analytics/fetchNetworth", async (_, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get("/analytics/net-worth");
    return response.data;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

const analyticsSlice = createSlice({
  name: "analytics",
  initialState,
  reducers: {
    clearAnalyticsError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      //monthly
      .addCase(fetchMonthlyAnalytics.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMonthlyAnalytics.fulfilled, (state, action) => {
        state.loading = false;
        state.monthly = action.payload;
      })
      .addCase(fetchMonthlyAnalytics.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Failed to fetch monthly";
      })
      //category
      .addCase(fetchCategoryAnalytics.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCategoryAnalytics.fulfilled, (state, action) => {
        state.loading = false;
        state.categories = action.payload;
      })
      .addCase(fetchCategoryAnalytics.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Failed to fetch category";
      })
      //summary
      .addCase(fetchSummary.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSummary.fulfilled, (state, action) => {
        state.loading = false;
        state.summary = action.payload;
      })
      .addCase(fetchSummary.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Failed to fetch summary";
      })
      //networth
      .addCase(fetchNetworth.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchNetworth.fulfilled, (state, action) => {
        state.loading = false;
        state.netWorth = action.payload;
      })
      .addCase(fetchNetworth.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Failed to fetch networth";
      });
  },
});

export const { clearAnalyticsError } = analyticsSlice.actions;
export default analyticsSlice.reducer;
