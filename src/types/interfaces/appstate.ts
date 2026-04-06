import type { Budget, Card, Category, Transaction, User } from "./inteface";

export interface AppState {
  user: User | null;
  cards: Card[];
  transactions: Transaction[];
  budgets: Budget[];
  loading: boolean;
  error: string | null;
  incomeCategories: Category[];
  expenseCategories: Category[];
}
