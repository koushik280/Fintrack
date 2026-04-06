import {
  createAsyncThunk,
  createSlice,
  type PayloadAction,
} from "@reduxjs/toolkit";
import type {
  Category,
  UserCategoryState,
} from "../../types/interfaces/categoryInterface";
import axiosInstance from "../../api/axiosInstance";
//import { isAxiosError } from "axios";
import { getErrorMessage } from "../../services/axiosError";

const initialState: UserCategoryState = {
  categories: [],
  loading: false,
  error: null,
  ui: {
    openDialog: false,
    editingCategory: null,
    newCategoryName: "",
  },
};

// const getErrorMessage = (error: any): string => {
//   return error.response?.data?.message || "Failed to fetch categories";
// };
// const getErrorMessage = (error: unknown): string => {
//   if (isAxiosError(error) && error.response?.data?.message) {
//     return error.response.data.message;
//   }
//   return "An unexpected error occurred";
// };
export const fetchUserCategories = createAsyncThunk<
  Category[],
  void,
  { rejectValue: string }
>("userCategories/fetchAll", async (_, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get("/categories");
    return response.data;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

export const createUserCategory = createAsyncThunk<
  Category,
  { name: string },
  { rejectValue: string }
>("userCategories/create", async (data, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post("/categories", data);
    return response.data;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

export const updateUserCategory = createAsyncThunk<
  Category,
  { id: string; name: string },
  { rejectValue: string }
>("userCategories/update", async ({ id, name }, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.patch(`/categories/${id}`, { name });
    return response.data;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

export const deleteUserCategory = createAsyncThunk<
  string,
  string,
  { rejectValue: string }
>("userCategories/delete", async (id, { rejectWithValue }) => {
  try {
    await axiosInstance.delete(`/categories/${id}`);
    return id;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

const userCategorySlice = createSlice({
  name: "userCategories",
  initialState,
  reducers: {
    clearUserCategoryError: (state) => {
      state.error = null;
    },

    // In userCategorySlice.ts
    // In userCategorySlice.ts
    openCategoryDialog: (
      state,
      action: PayloadAction<{ _id?: string; name?: string }>,
    ) => {
      state.ui.openDialog = true;
      if (action.payload && action.payload._id) {
        // Edit mode: populate with existing category
        state.ui.editingCategory = {
          _id: action.payload._id,
          name: action.payload.name!,
        };
        state.ui.newCategoryName = action.payload.name!;
      } else {
        // Add mode: clear editing state
        state.ui.editingCategory = null;
        state.ui.newCategoryName = "";
      }
    },
    closeCategoryDialog: (state) => {
      state.ui.openDialog = false;
      state.ui.editingCategory = null;
      state.ui.newCategoryName = "";
    },
    setNewCategoryName: (state, action: PayloadAction<string>) => {
      state.ui.newCategoryName = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchUserCategories.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchUserCategories.fulfilled, (state, action) => {
        state.loading = false;
        state.categories = action.payload;
      })
      .addCase(fetchUserCategories.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Failed to fetch categories";
      })
      .addCase(createUserCategory.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createUserCategory.fulfilled, (state, action) => {
        state.loading = false;
        state.ui.openDialog = false;
        state.ui.editingCategory = null;
        state.ui.newCategoryName = "";
        state.categories.push(action.payload);
      })
      .addCase(createUserCategory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Failed to create category";
      })
      .addCase(updateUserCategory.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateUserCategory.fulfilled, (state, action) => {
        state.loading = false;
        state.ui.openDialog = false;
        state.ui.editingCategory = null;
        state.ui.newCategoryName = "";
        const index = state.categories.findIndex(
          (c) => c._id === action.payload._id,
        );
        if (index !== -1) state.categories[index] = action.payload;
      })
      .addCase(updateUserCategory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Failed to update category";
      })
      .addCase(deleteUserCategory.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteUserCategory.fulfilled, (state, action) => {
        state.loading = false;
        state.categories = state.categories.filter(
          (c) => c._id !== action.payload,
        );
      })
      .addCase(deleteUserCategory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Failed to delete category";
      });
  },
});

export const {
  clearUserCategoryError,
  openCategoryDialog,
  closeCategoryDialog,
  setNewCategoryName,
} = userCategorySlice.actions;
export default userCategorySlice.reducer;
