import type { Budget } from "./inteface";

export interface BudgetState {
  budgets: Budget[];
  loading: boolean;
  error: string | null;
  ui:{
    openDialog: boolean;
    editingBudget: Budget | null;
  }

}
