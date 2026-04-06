import { isAxiosError } from "axios";
import type { CardState } from "../../types/interfaces/cardState";
import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Card } from "../../types/interfaces/inteface";
import axiosInstance from "../../api/axiosInstance";
//import type { Payload } from "recharts/types/component/DefaultTooltipContent";

const initialState: CardState = {
  cards: [],
  loading: false,
  error: null,
  ui: {
    openDialog: false,
    editingCard: null,
  },
};


//Helper to extract error message from API response
const getErrorMessage = (error: unknown): string => {
  if (isAxiosError(error) && error.response?.data?.message) {
    return error.response.data.message;
  }

  return "An unexpected error occured";
};

//Fetch All cards
export const fetchCards = createAsyncThunk<
  Card[],
  void,
  { rejectValue: string }
>("cards/fetchAll", async (_, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get("/cards");
    console.log("FetchCard", response.data);
    return response.data;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

// Create card
export const createCard = createAsyncThunk<
  Card,
  Omit<Card, "_id" | "user" | "createdAt" | "updatedAt">,
  { rejectValue: string }
>("cards/create", async (cardData, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post("/cards", cardData);
    console.log("CreateCard", response.data);
    return response.data;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

// Update card
export const updateCard = createAsyncThunk<
  Card,
  { _id: string; data: Partial<Card> },
  { rejectValue: string }
>("cards/update", async ({ _id, data }, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.put(`/cards/${_id}`, data);
    console.log("UpdateCard", response.data);
    return response.data;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

// Delete card
export const deleteCard = createAsyncThunk<
  string,
  string,
  { rejectValue: string }
>("cards/delete", async (_id, { rejectWithValue }) => {
  try {
    await axiosInstance.delete(`/cards/${_id}`);
    return _id;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

const cardSlice = createSlice({
  name: "cards",
  initialState,
  reducers: {
    clearCardError: (state) => {
      state.error = null;
    },
    openCardDialog: (state, action:PayloadAction<Card|undefined>) => {
      state.ui.openDialog = true;
      state.ui.editingCard = action.payload||null;
    },
    closeCardDialog: (state) => {
      state.ui.openDialog = false;
      state.ui.editingCard = null;
    },
  },
  extraReducers: (builder) => {
    //fetch card
    builder
      .addCase(fetchCards.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCards.fulfilled, (state, action) => {
        state.loading = false;
        state.cards = action.payload;
      })
      .addCase(fetchCards.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Failed to fetch cards";
      })
      // Create card
      .addCase(createCard.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createCard.fulfilled, (state, action) => {
        state.loading = false;
        state.cards.push(action.payload);
      })
      .addCase(createCard.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Failed to create card";
      })
      //update card
      .addCase(updateCard.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateCard.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.cards.findIndex(
          (c) => c._id === action.payload._id,
        );
        if (index !== -1) state.cards[index] = action.payload;
      })
      .addCase(updateCard.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Failed to update card";
      })
      // Delete card
      .addCase(deleteCard.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteCard.fulfilled, (state, action) => {
        state.loading = false;
        state.cards = state.cards.filter((c) => c._id !== action.payload);
      })
      .addCase(deleteCard.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Failed to delete card";
      });
  },
});
export const { clearCardError, openCardDialog, closeCardDialog } = cardSlice.actions;
export default cardSlice.reducer;
