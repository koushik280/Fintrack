// ----- Types -----
export interface DashboardStats {
  totalUsers: number;
  totalTransactions: number;
  totalIncome: number;
  totalExpense: number;
  cashCount: number;
  cardCount: number;
  recentTransactions: Transaction[]; // we can define a proper type later
}

export interface User {
  _id: string;
  name: string;
  email: string;
  role: string;
  plan: string;
  isBlocked: boolean;
  subscription: {
    plan: string;
    status: string;
    startDate: string;
    endDate?: string;
  };
  createdAt: string;
}

export interface Transaction {
  _id: string;
  amount: number;
  date: string;
  description: string;
  category: string;
  type: string;
  user: { _id: string; name: string; email: string };
  card?: { nickname: string; lastFour: string };
}

export interface AuditLog {
  _id: string;
  adminId: { _id: string; name: string; email: string };
  action: string;
  targetId: string;
  targetModel: string;
  details?: Record<string, unknown>; // optional, can be refined later
  createdAt: string;
}
export interface FlaggedTransactionResponse {
  message: string;
  flagged: {
    _id: string;
    transaction: string;
    reason?: string;
    resolved: boolean;
    resolvedBy?: string;
    createdAt: string;
  };
}
export interface AdminState {
  // Data
  dashboardStats: DashboardStats | null;
  users: User[];
  userDetails: {
    user: User | null;
    totalIncome: number;
    totalExpense: number;
    recentTransactions: Transaction[];
  } | null;
  transactions: Transaction[];
  // Pagination
  usersTotal: number;
  usersPage: number;
  usersPages: number;
  transactionsTotal: number;
  transactionsPage: number;
  transactionsPages: number;
  categorySpending: Array<{ name: string; value: number }>;

  transactionFilters: {
    type: string;
    mode: string;
    startDate: string;
    endDate: string;
    page: number;
    limit: number;
  };

  auditLogs: AuditLog[];
  auditLogsTotal: number;
  auditLogsPage: number;
  auditLogsPages: number;

  auditLogFilters: {
    page?: number;
    limit?: number;
    startDate?: string;
    endDate?: string;
    // add other filters like action, dateRange, etc. if needed
  };
  // UI state for dialogs, etc.
  ui: {
    blockUserDialogOpen: boolean;
    blockingUser: User | null;
    blockReason: string;
    flagTransactionDialogOpen: boolean;
    flaggingTransaction: Transaction | null;
    flagReason: string;
    userDetailsDialogOpen: boolean;
    viewingUser: User | null;
  };
  // Loading & error
  loading: boolean;
  error: string | null;
  monthlyTrend: Array<{ month: string; income: number; expenses: number }>;
}
