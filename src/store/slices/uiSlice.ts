// src/store/slices/uiSlice.ts
import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { UiState } from "../../types/interfaces/uistateInterface";

const initialState: UiState = {
  registerForm: {
    name: "",
    email: "",
    password: "",
  },
  registrationSuccess: false,
  loginForm: {
    email: "",
    password: "",
  },
  loginSuccessMessage: "",

  forgotPassword: {
    email: "",
    loading: false,
    successMessage: null,
    errorMessage: null,
  },
  resetPassword: {
    loading: false,
    errorMessage: null,
  },
};

const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    updateRegisterForm: (
      state,
      action: PayloadAction<Partial<UiState["registerForm"]>>,
    ) => {
      state.registerForm = { ...state.registerForm, ...action.payload };
    },
    clearRegisterForm: (state) => {
      state.registerForm = initialState.registerForm;
      state.registrationSuccess = false;
    },
    setRegistrationSuccess: (state, action: PayloadAction<boolean>) => {
      state.registrationSuccess = action.payload;
    },
    // Login actions
    updateLoginForm: (
      state,
      action: PayloadAction<Partial<UiState["loginForm"]>>,
    ) => {
      state.loginForm = { ...state.loginForm, ...action.payload };
    },
    clearLoginForm: (state) => {
      state.loginForm = initialState.loginForm;
    },
    setLoginSuccessMessage: (state, action: PayloadAction<string>) => {
      state.loginSuccessMessage = action.payload;
    },
    clearLoginSuccessMessage: (state) => {
      state.loginSuccessMessage = "";
    },

    setForgotPasswordEmail: (state, action: PayloadAction<string>) => {
      state.forgotPassword.email = action.payload;
    },
    setForgotPasswordLoading: (state, action: PayloadAction<boolean>) => {
      state.forgotPassword.loading = action.payload;
    },
    setForgotPasswordSuccess: (state, action: PayloadAction<string>) => {
      state.forgotPassword.successMessage = action.payload;
      state.forgotPassword.errorMessage = null;
    },
    setForgotPasswordError: (state, action: PayloadAction<string>) => {
      state.forgotPassword.errorMessage = action.payload;
      state.forgotPassword.successMessage = null;
    },
    resetForgotPassword: (state) => {
      state.forgotPassword = {
        email: "",
        loading: false,
        successMessage: null,
        errorMessage: null,
      };
    },
    setResetPasswordLoading: (state, action: PayloadAction<boolean>) => {
      state.resetPassword.loading = action.payload;
    },
    setResetPasswordError: (state, action: PayloadAction<string | null>) => {
      state.resetPassword.errorMessage = action.payload;
    },
    resetResetPassword: (state) => {
      state.resetPassword = initialState.resetPassword;
    },
  },
});

export const {
  updateRegisterForm,
  clearRegisterForm,
  setRegistrationSuccess,
  updateLoginForm,
  clearLoginForm,
  setLoginSuccessMessage,
  clearLoginSuccessMessage,
  setForgotPasswordEmail,
  setForgotPasswordLoading,
  setForgotPasswordSuccess,
  setForgotPasswordError,
  resetForgotPassword,
  setResetPasswordLoading,
  setResetPasswordError,
  resetResetPassword,
  
} = uiSlice.actions;
export default uiSlice.reducer;
