export interface Card {
  _id: string;
  nickname: string;
  lastFour: string;
  bank: string;
  type: "Visa" | "Mastercard" | "Amex" | "Discover";
  balance: number;
}

export interface Transaction {
  _id: string;
  amount: number;
  date: string; // ISO string
  description: string;
  category: string;
  type: "income" | "expense";
  cardId?: string; // if associated with a cardP
}

export interface Budget {
  _id: string;
  category: string;
  month: string; // YYYY-MM
  amount: number;
  spent: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  plan: "free" | "pro";
  role: "user" | "admin";
  subscription?: {
    plan: "free" | "pro";
    status: "active" | "expired" | "canceled";
    startDate: string;
    endDate?: string;
  };
  createdAt?: string;
  updatedAt?: string;
  bio?: string;
}

export interface Category {
  id: string;
  name: string;
  type: "income" | "expense";
  isCustom?: boolean;
  isDefault: boolean; // to distinguish from defaults
}
