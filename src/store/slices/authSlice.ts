// src/store/slices/authSlice.ts
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "../../api/axiosInstance";
import Cookies from "js-cookie";
import type { AuthState } from "../../types/interfaces/atuhInterface";
import type { User } from "../../types/interfaces/inteface";
import { getErrorMessage } from "../../services/axiosError";

// Helper to set cookies after login
const setAuthCookies = (accessToken: string, user: User) => {
  Cookies.set("accessToken", accessToken, { expires: 15 / (24 * 60) }); // 15 minutes
  Cookies.set("user", JSON.stringify(user), { expires: 7 });
  Cookies.set("role", user.role, { expires: 7 });
};

const clearAuthCookies = () => {
  Cookies.remove("accessToken");
  Cookies.remove("user");
  Cookies.remove("role");
};

// Read from cookies on app start
//const accessToken = Cookies.get("accessToken") ?? null;
const userCookie = Cookies.get("user");
const user = userCookie ? JSON.parse(userCookie) : null;

const initialState: AuthState = {
  user,
  isLoading: false,
  error: "",
  //isInitialized: true,
  isInitialized: false,
};

// Register – no token returned
export const register = createAsyncThunk<
  User,
  { name: string; email: string; password: string },
  { rejectValue: string }
>("auth/register", async (userData, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post("/auth/register", userData);
    return response.data; // user only
  } catch (error) {
    return rejectWithValue(
      // error.response?.data?.message || "Registration failed",
      getErrorMessage(error),
    );
  }
});

// Login – returns user + accessToken (refresh token is in httpOnly cookie)
export const login = createAsyncThunk<
  User & { accessToken: string },
  { email: string; password: string },
  { rejectValue: string }
>("auth/login", async (credentials, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post("/auth/login", credentials);
    const { accessToken, ...user } = response.data;
    setAuthCookies(accessToken, user);
    return user;
  } catch (error) {
    return rejectWithValue(
      //error.response?.data?.message || "Login failed"
      getErrorMessage(error),
    );
  }
});

// Admin Login – same as above
export const adminLogin = createAsyncThunk<
  User & { accessToken: string },
  { email: string; password: string },
  { rejectValue: string }
>("auth/adminLogin", async (credentials, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post("/auth/admin/login", credentials);
    const { accessToken, ...user } = response.data;
    setAuthCookies(accessToken, user);
    return user;
  } catch (error) {
    return rejectWithValue(
      // error.response?.data?.message || "Admin login failed",
      getErrorMessage(error),
    );
  }
});

// Logout – clear all cookies
export const logout = createAsyncThunk<null, void, { rejectValue: string }>(
  "auth/logout",
  async (_, { rejectWithValue }) => {
    try {
      await axiosInstance.post("/auth/logout");
      clearAuthCookies();
      return null;
    } catch (error) {
      return rejectWithValue(
        //error.response?.data?.message || "Logout failed"
        getErrorMessage(error),
      );
    }
  },
);

// Forgot password (no change)
export const forgotPassword = createAsyncThunk<
  { message: string },
  { email: string },
  { rejectValue: string }
>(
  "auth/forgotPassword",
  async (data: { email: string }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post("/auth/forgot-password", data);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        // error.response?.data?.message || "Forgot password failed",
        getErrorMessage(error),
      );
    }
  },
);

// Reset password
export const resetPassword = createAsyncThunk<
  { message: string },
  { token: string; newpassword: string },
  { rejectValue: string }
>(
  "auth/resetPassword",
  async (data: { token: string; newpassword: string }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post("/auth/reset-password", data);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        // error.response?.data?.message || "Reset password failed",
        getErrorMessage(error),
      );
    }
  },
);

// Update user profile
export const updateUser = createAsyncThunk<
  User,
  { name: string; email: string },
  { rejectValue: string }
>("auth/updateUser", async (userData, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.put("/auth/me", userData);
    const updatedUser = response.data;
    // Update cookies with the new user data
    Cookies.set("user", JSON.stringify(updatedUser), { expires: 7 });
    Cookies.set("role", updatedUser.role, { expires: 7 });
    return updatedUser;
  } catch (error) {
    return rejectWithValue(
      //error.response?.data?.message || "Failed to update profile",
      getErrorMessage(error),
    );
  }
});

export const fetchCurrentUser = createAsyncThunk<
  User,
  void,
  { rejectValue: string }
>("auth/fetchCurrentUser", async (_, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get("/auth/me");
    return response.data;
  } catch (error) {
    return rejectWithValue(
      //error.response?.data?.message || "Failed to fetch user",
      getErrorMessage(error),
    );
  }
});

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Register
      .addCase(register.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(register.fulfilled, (state) => {
        state.isLoading = false;
      })
      .addCase(register.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload ?? "Failed to register";
      })
      // Login
      .addCase(login.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload;
      })
      .addCase(login.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload ?? "Failed to login";
      })
      // Admin Login
      .addCase(adminLogin.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(adminLogin.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload;
      })
      .addCase(adminLogin.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload ?? "Failed to login";
      })
      // Logout
      .addCase(logout.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(logout.fulfilled, (state) => {
        state.isLoading = false;
        state.user = null;
        state.isInitialized = true;
        clearAuthCookies();
      })
      .addCase(logout.rejected, (state, action) => {
        state.isLoading = false;
        state.user = null;
        //state.isInitialized = true;
        clearAuthCookies();
        state.error = action.payload ?? "Failed to logout";
      })
      // Forgot & reset password
      .addCase(forgotPassword.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(forgotPassword.fulfilled, (state) => {
        state.isLoading = false;
      })
      .addCase(forgotPassword.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload ?? "Failed to forgot password";
      })
      .addCase(resetPassword.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(resetPassword.fulfilled, (state) => {
        state.isLoading = false;
      })
      .addCase(resetPassword.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload ?? "Failed to reset password";
      })

      .addCase(updateUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload;
      })
      .addCase(updateUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload ?? "Failed to update profile";
      })
      .addCase(fetchCurrentUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchCurrentUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload;
        state.isInitialized = true;
        Cookies.set("user", JSON.stringify(action.payload), { expires: 7 });
        Cookies.set("role", action.payload.role, { expires: 7 });
      })
      .addCase(fetchCurrentUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload ?? "Failed to fetch user";
        state.isInitialized = true;
        state.user = null;
      });
  },
});

export const { clearError } = authSlice.actions;
export default authSlice.reducer;
