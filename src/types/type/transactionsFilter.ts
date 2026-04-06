export type TransactionFilters = {
  type?: "income" | "expense";
  category?: string;
  startDate?: string;
  endDate?: string;
  cardId?: string;
};