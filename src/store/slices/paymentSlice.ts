import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import type { PaymentState } from "../../types/interfaces/paymentInterface";
import axiosInstance from "../../api/axiosInstance";
import { getErrorMessage } from "../../services/axiosError";

const initialState: PaymentState = {
  loading: false,
  error: null,
};

export const createcheckOutSession = createAsyncThunk<
  { sessionId: string; mockPaymentUrl: string },
  { plan: string },
  { rejectValue: string }
>("payment/createCheckoutSession", async (data, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post("/payments/create-session", data);
    return response.data;
  } catch (error) {
    return rejectWithValue(
      getErrorMessage(error)
      //error.response?.data?.message || "Failed to create session",
    );
  }
});

export const verifyPayment = createAsyncThunk<
  { message: string },
  { sessionId: string; success: boolean },
  { rejectValue: string }
>("payment/verifyPayment", async (data, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post("/payments/verify", data);
    return response.data;
  } catch (error) {
    return rejectWithValue(
      getErrorMessage(error)
      //error.response?.data?.message || "Payment verification failed",
    );
  }
});

const paymentSlice = createSlice({
  name: "payment",
  initialState,
  reducers: {
    clearPaymentError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createcheckOutSession.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createcheckOutSession.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(createcheckOutSession.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Failed to create session";
      })
      .addCase(verifyPayment.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(verifyPayment.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(verifyPayment.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Verification failed";
      });
  },
});

export const { clearPaymentError } = paymentSlice.actions;
export default paymentSlice.reducer;



