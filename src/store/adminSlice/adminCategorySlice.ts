import {
  createAsyncThunk,
  createSlice,
  type PayloadAction,
} from "@reduxjs/toolkit";
import type {
  AdminCategoryState,
  SystemCategory,
  UserCategoryForAdmin,
} from "../../types/admin/systemcategoryInterface";
import axiosInstance from "../../api/axiosInstance";
import { getErrorMessage } from "../../services/axiosError";

const initialState: AdminCategoryState = {
  systemCategories: [],
  userCategories: [],
  loading: false,
  error: null,
  analytics: { mostUsed: [], spending: [] },
  pagination: {
    total: 0,
    page: 1,
    pages: 1,
    limit: 10,
  },
  filters: {
    search: "",
    sortBy: "name",
    sortOrder: "asc",
    isActive: undefined,
  },
  ui: {
    editCategoryDialogOpen: false,
    editingCategory: null,
    editCategoryName: "",
    flagDialogOpen: false,
    flaggingCategory: null,
    createCategoryDialogOpen: false,
    newCategoryName: "",
  },
};

// const getErrorMessage = (error: any): string => {
//   return error.response?.data?.message || "An unexpected error occurred";
// };

// ------------------ System Categories ------------------
export const fetchSystemCategories = createAsyncThunk<
  {
    categories: SystemCategory[];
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
    isActive?: boolean;
  },
  { rejectValue: string }
>("adminCategory/fetchSystem", async (params, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get("/admin/categories", { params });
    return response.data;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

export const createSystemCategory = createAsyncThunk<
  SystemCategory,
  { name: string },
  { rejectValue: string }
>("adminCategory/createSystem", async (data, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post("/admin/categories", data);
    return response.data;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

export const updateSystemCategory = createAsyncThunk<
  SystemCategory,
  { id: string; name?: string; isActive?: boolean },
  { rejectValue: string }
>(
  "adminCategory/updateSystem",
  async ({ id, ...data }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.patch(
        `/admin/categories/${id}`,
        data,
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

export const deleteSystemCategory = createAsyncThunk<
  string,
  string,
  { rejectValue: string }
>("adminCategory/deleteSystem", async (id, { rejectWithValue }) => {
  try {
    await axiosInstance.delete(`/admin/categories/${id}`);
    return id;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

// ------------------ User Categories (for admin) ------------------

export const fetchUserCategoriesForAdmin = createAsyncThunk<
  UserCategoryForAdmin[],
  void,
  { rejectValue: string }
>("adminCategory/fetchUser", async (_, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get("/admin/categories/user");
    return response.data;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

export const flagCategory = createAsyncThunk<
  { _id: string; isFlagged: boolean },
  { id: string },
  { rejectValue: string }
>("adminCategory/flag", async ({ id }, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.patch(`/admin/categories/${id}/flag`);
    return { _id: id, isFlagged: response.data.category.isFlagged };
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

export const fetchCategoryAnalytics = createAsyncThunk<
  {
    mostUsed: Array<{ _id: string; count: number }>;
    spending: Array<{ _id: string; total: number }>;
  },
  void,
  { rejectValue: string }
>("adminCategory/fetchAnalytics", async (_, { rejectWithValue }) => {
  try {
    const res = await axiosInstance.get("/admin/categories/analytics");
    return res.data;
  } catch (err) {
    return rejectWithValue(getErrorMessage(err));
  }
});

// ------------------ Slice ------------------

const adminCategorySlice = createSlice({
  name: "adminCategory",
  initialState,
  reducers: {
    clearAdminCategoryError: (state) => {
      state.error = null;
    },
    openEditCategoryDialog: (state, action: { payload: SystemCategory }) => {
      state.ui.editCategoryDialogOpen = true;
      state.ui.editingCategory = action.payload;
      state.ui.editCategoryName = action.payload.name;
    },
    closeEditCategoryDialog: (state) => {
      state.ui.editCategoryDialogOpen = false;
      state.ui.editingCategory = null;
      state.ui.editCategoryName = "";
    },
    setEditCategoryName: (state, action: { payload: string }) => {
      state.ui.editCategoryName = action.payload;
    },
    openFlagDialog: (state, action: { payload: UserCategoryForAdmin }) => {
      state.ui.flagDialogOpen = true;
      state.ui.flaggingCategory = action.payload;
    },
    closeFlagDialog: (state) => {
      state.ui.flagDialogOpen = false;
      state.ui.flaggingCategory = null;
    },
    openCreateCategoryDialog: (state) => {
      state.ui.createCategoryDialogOpen = true;
      state.ui.newCategoryName = "";
    },
    closeCreateCategoryDialog: (state) => {
      state.ui.createCategoryDialogOpen = false;
      state.ui.newCategoryName = "";
    },
    setNewCategoryName: (state, action: PayloadAction<string>) => {
      state.ui.newCategoryName = action.payload;
    },

    setSystemCategoryFilters: (
      state,
      action: PayloadAction<Partial<AdminCategoryState["filters"]>>,
    ) => {
      state.filters = { ...state.filters, ...action.payload };
      state.pagination.page = 1; // reset to first page
    },

    setSystemCategoryPage: (state, action: PayloadAction<number>) => {
      state.pagination.page = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // fetchSystemCategories
      .addCase(fetchSystemCategories.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSystemCategories.fulfilled, (state, action) => {
        state.loading = false;
        state.systemCategories = action.payload.categories;
        state.pagination.total = action.payload.total;
        state.pagination.page = action.payload.page;
        state.pagination.pages = action.payload.pages;
      })
      .addCase(fetchSystemCategories.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Failed to fetch system categories";
      })
      // createSystemCategory
      .addCase(createSystemCategory.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createSystemCategory.fulfilled, (state) => {
        state.loading = false;
        // state.systemCategories.push(action.payload);
      })
      .addCase(createSystemCategory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Failed to create category";
      })
      // updateSystemCategory
      .addCase(updateSystemCategory.fulfilled, (state) => {
        state.loading = false;
        // const index = state.systemCategories.findIndex(
        //   (c) => c._id === action.payload._id,
        // );
        // if (index !== -1) state.systemCategories[index] = action.payload;

        state.ui.editCategoryDialogOpen = false;
        state.ui.editingCategory = null;
        state.ui.editCategoryName = "";
      })
      .addCase(updateSystemCategory.rejected, (state, action) => {
        state.error = action.payload ?? "Failed to update category";
      })
      // deleteSystemCategory
      .addCase(deleteSystemCategory.fulfilled, (state) => {
        state.loading = false;
        // state.systemCategories = state.systemCategories.filter(
        //   (c) => c._id !== action.payload,
        // );
      })
      // fetchUserCategoriesForAdmin
      .addCase(fetchUserCategoriesForAdmin.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchUserCategoriesForAdmin.fulfilled, (state, action) => {
        state.loading = false;
        state.userCategories = action.payload;
      })
      .addCase(fetchUserCategoriesForAdmin.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Failed to fetch user categories";
      })
      // flagCategory
      .addCase(flagCategory.fulfilled, (state, action) => {
        const index = state.userCategories.findIndex(
          (c) => c._id === action.payload._id,
        );
        if (index !== -1) {
          state.userCategories[index].isFlagged = action.payload.isFlagged;
        }
        state.ui.flagDialogOpen = false;
        state.ui.flaggingCategory = null;
      })
      .addCase(fetchCategoryAnalytics.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchCategoryAnalytics.fulfilled, (state, action) => {
        state.loading = false;
        state.analytics = action.payload;
      })
      .addCase(fetchCategoryAnalytics.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Failed to fetch analytics";
      });
  },
});

export const {
  clearAdminCategoryError,
  openEditCategoryDialog,
  closeEditCategoryDialog,
  setEditCategoryName,
  openFlagDialog,
  closeFlagDialog,
  openCreateCategoryDialog,
  closeCreateCategoryDialog,
  setNewCategoryName,
  setSystemCategoryFilters,
  setSystemCategoryPage,
} = adminCategorySlice.actions;

export default adminCategorySlice.reducer;
