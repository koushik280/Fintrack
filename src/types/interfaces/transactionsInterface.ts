import type { Transaction } from "./inteface";

export interface PaginationMeta {
  total: number;
  page: number;
  pages: number;
  limit: number;
}

export interface TransactionFilters {
  type?: "income" | "expense";
  category?: string;
  startDate?: string;
  endDate?: string;
  cardId?: string;
  search?: string;
  sortBy?: "date" | "amount";
  sortOrder?: "asc" | "desc";
}

export interface TransactionState {
  transactions: Transaction[];
  loading: boolean;
  error: string | null;
  pagination: PaginationMeta;
  filters: TransactionFilters;
  ui: {
    openDialog: boolean;
    editingTransaction: Transaction | null;
    openUploadDialog: boolean;
    uploadFile: File | null;
    uploadLoading: boolean;
    uploadError: string | null;
    uploadSuccess: string | null;
  };
}
