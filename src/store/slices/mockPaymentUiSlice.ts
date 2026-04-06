import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

interface MockPaymentUiState {
  processing: boolean;
  message: string | null;
}

const initialState: MockPaymentUiState = {
  processing: false,
  message: null,
};

const mockPaymentUiSlice = createSlice({
  name: 'mockPaymentUi',
  initialState,
  reducers: {
    setProcessing: (state, action: PayloadAction<boolean>) => {
      state.processing = action.payload;
    },
    setMessage: (state, action: PayloadAction<string | null>) => {
      state.message = action.payload;
    },
    reset: (state) => {
      state.processing = false;
      state.message = null;
    },
  },
});

export const { setProcessing, setMessage, reset } = mockPaymentUiSlice.actions;
export default mockPaymentUiSlice.reducer;