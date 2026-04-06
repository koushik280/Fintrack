import {
  createSlice,
  createAsyncThunk,
  type PayloadAction,
} from "@reduxjs/toolkit";
import axiosInstance from "../../api/axiosInstance";
import { getErrorMessage } from "../../services/axiosError";

type FeatureData = { title: string; description: string; icon?: string };
type TestimonialData = {
  name: string;
  role: string;
  avatar: string;
  rating: number;
  text: string;
};
type FaqData = { q: string; a: string };
type ContentData = FeatureData | TestimonialData | FaqData;
interface ContentItem {
  _id: string;
  type: "feature" | "testimonial" | "faq";
  data: ContentData;
  order: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface AdminContentState {
  items: ContentItem[];
  loading: boolean;
  error: string | null;
  ui: {
    openDialog: boolean;
    editingItem: ContentItem | null;
    formData: {
      type: "feature" | "testimonial" | "faq";
      data: Partial<ContentData>;
      order: number;
    };
  };
}

const initialState: AdminContentState = {
  items: [],
  loading: false,
  error: null,
  ui: {
    openDialog: false,
    editingItem: null,
    formData: {
      type: "feature",
      data: {},
      order: 0,
    },
  },
};

// const getErrorMessage = (error: any) =>
//   error.response?.data?.message || "An error occurred";

// Fetch all content
export const fetchAllContent = createAsyncThunk<
  ContentItem[],
  void,
  { rejectValue: string }
>("adminContent/fetchAll", async (_, { rejectWithValue }) => {
  try {
    const res = await axiosInstance.get("/admin/content");
    return res.data;
  } catch (err) {
    return rejectWithValue(getErrorMessage(err));
  }
});

// Create a new content item
export const createContent = createAsyncThunk<
  ContentItem,
  { type: string; data: ContentData; order?: number },
  { rejectValue: string }
>("adminContent/create", async (payload, { rejectWithValue }) => {
  try {
    const res = await axiosInstance.post("/admin/content", payload);
    return res.data;
  } catch (err) {
    return rejectWithValue(getErrorMessage(err));
  }
});

// Update a content item
export const updateContent = createAsyncThunk<
  ContentItem,
  {
    id: string;
    data?: Partial<ContentData>;
    order?: number;
    isActive?: boolean;
  },
  { rejectValue: string }
>("adminContent/update", async ({ id, ...updates }, { rejectWithValue }) => {
  try {
    const res = await axiosInstance.patch(`/admin/content/${id}`, updates);
    return res.data;
  } catch (err) {
    return rejectWithValue(getErrorMessage(err));
  }
});

// Delete a content item
export const deleteContent = createAsyncThunk<
  string,
  string,
  { rejectValue: string }
>("adminContent/delete", async (id, { rejectWithValue }) => {
  try {
    await axiosInstance.delete(`/admin/content/${id}`);
    return id;
  } catch (err) {
    return rejectWithValue(getErrorMessage(err));
  }
});

const adminContentSlice = createSlice({
  name: "adminContent",
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    openContentDialog: (
      state,
      action: PayloadAction<ContentItem | undefined>,
    ) => {
      state.ui.openDialog = true;
      if (action.payload) {
        state.ui.editingItem = action.payload;
        state.ui.formData = {
          type: action.payload.type,
          data: action.payload.data,
          order: action.payload.order,
        };
      } else {
        state.ui.editingItem = null;
        state.ui.formData = {
          type: "feature",
          data: { title: "", description: "" },
          order: 0,
        };
      }
    },
    closeContentDialog: (state) => {
      state.ui.openDialog = false;
      state.ui.editingItem = null;
    },

    // setFormDataField: (
    //   state,
    //   action: PayloadAction<{ field: string; value: any }>,
    // ) => {
    //   const { field, value } = action.payload;
    //   if (field === "type") {
    //     state.ui.formData.type = value;
    //     // Reset data based on type
    //     state.ui.formData.data = {};
    //   } else if (field === "order") {
    //     state.ui.formData.order = value;
    //   } else if (field.startsWith("data.")) {
    //     const dataKey = field.split(".")[1];
    //     state.ui.formData.data[dataKey] = value;
    //   }
    // },

    setContentFormData: (
      state,
      action: PayloadAction<Partial<AdminContentState["ui"]["formData"]>>,
    ) => {
      state.ui.formData = { ...state.ui.formData, ...action.payload };
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAllContent.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchAllContent.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchAllContent.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Failed to fetch content";
      })
      .addCase(createContent.pending, (state) => {
        state.loading = true;
      })
      .addCase(createContent.fulfilled, (state, action) => {
        state.loading = false;
        state.items.push(action.payload);
      })
      .addCase(createContent.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Failed to create content";
      })
      .addCase(updateContent.pending, (state) => {
        state.loading = true;
      })
      .addCase(updateContent.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.items.findIndex(
          (i) => i._id === action.payload._id,
        );
        if (index !== -1) state.items[index] = action.payload;
      })
      .addCase(updateContent.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Failed to update content";
      })
      .addCase(deleteContent.pending, (state) => {
        state.loading = true;
      })
      .addCase(deleteContent.fulfilled, (state, action) => {
        state.loading = false;
        state.items = state.items.filter((i) => i._id !== action.payload);
      })
      .addCase(deleteContent.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Failed to delete content";
      });
  },
});

export const {
  clearError,
  openContentDialog,
  closeContentDialog,
  //setFormDataField,
  setContentFormData,
} = adminContentSlice.actions;
export type{ContentItem, ContentData, FeatureData, TestimonialData, FaqData }
export default adminContentSlice.reducer;
