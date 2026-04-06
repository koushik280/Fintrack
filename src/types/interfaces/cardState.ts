import type { Card } from "./inteface";

export interface CardState {
  cards: Card[];
  loading: boolean;
  error: string | null;
  ui: {
    openDialog: boolean;
    editingCard: Card | null;
  };
}
