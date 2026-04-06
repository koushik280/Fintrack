export interface MonthlyData {
  month: string;
  income: number;
  expenses: number;
}

export interface CategoryData {
  name: string;
  value: number;
}

export interface SummaryData {
  income: number;
  expenses: number;
  balance: number;
}

export interface AnalyticsState {
  monthly: MonthlyData[];
  categories: CategoryData[];
  summary: SummaryData | null;
  loading: boolean;
  error: string | null;
  netWorth: Array<{ month: string; netWorth: number }>;
}
