import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { ReportsUiState } from "../../types/interfaces/reportuiInterface";

// Helper to get date 30 days ago in YYYY-MM-DD format
const getDefaultStartDate = () => {
  const date = new Date();
  date.setDate(date.getDate() - 30);
  return date.toISOString().split("T")[0];
};

const initialState: ReportsUiState = {
  startDate: getDefaultStartDate(),
  endDate: new Date().toISOString().split("T")[0],
  page: 1,
  limit: 10,
  total: 0,
  pages: 1,
};

const reportsUiSlice = createSlice({
  name: "reportsUi",
  initialState,
  reducers: {
    setStartDate: (state, action: PayloadAction<string>) => {
      state.startDate = action.payload;
      state.page = 1;
    },
    setEndDate: (state, action: PayloadAction<string>) => {
      state.endDate = action.payload;
      state.page = 1;
    },
    setDateRange: (
      state,
      action: PayloadAction<{ start: string; end: string }>,
    ) => {
      state.startDate = action.payload.start;
      state.endDate = action.payload.end;
      state.page = 1;
    },
    showAll: (state) => {
      state.startDate = "2000-01-01";
      state.endDate = new Date().toISOString().split("T")[0];
      state.page = 1;
    },
    setPage: (state, action: PayloadAction<number>) => {
      state.page = action.payload;
    },
    setPagination: (
      state,
      action: PayloadAction<{ total: number; pages: number }>,
    ) => {
      state.total = action.payload.total;
      state.pages = action.payload.pages;
    },
  },
});

export const {
  setStartDate,
  setEndDate,
  setDateRange,
  showAll,
  setPage,
  setPagination,
} = reportsUiSlice.actions;
export default reportsUiSlice.reducer;
