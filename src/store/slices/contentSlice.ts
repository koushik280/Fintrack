import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import type {
  ContentItem,
  ContentState,
} from "../../types/interfaces/contentInterface";
import axiosInstance from "../../api/axiosInstance";
import { getErrorMessage } from "../../services/axiosError";

const initialState: ContentState = {
  features: [],
  testimonials: [],
  faqs: [],
  loading: false,
  error: null,
};

// const getErrorMessage = (error: any) =>
//   error.response?.data?.message || "An error occurred";

export const fetchContentByType = createAsyncThunk<
  ContentItem[],
  string,
  { rejectValue: string }
>("content/fetchByType", async (type, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get(`/content/${type}`);
    return response.data;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

const contentSlice = createSlice({
  name: "content",
  initialState,
  reducers: {
    clearContentError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchContentByType.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchContentByType.fulfilled, (state, action) => {
        state.loading = false;
        const type = action.meta.arg;
        if (type === "feature") state.features = action.payload;
        else if (type === "testimonial") state.testimonials = action.payload;
        else if (type === "faq") state.faqs = action.payload;
      })
      .addCase(fetchContentByType.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Failed to fetch content";
      });
  },
});

export const { clearContentError } = contentSlice.actions;
export default contentSlice.reducer;
