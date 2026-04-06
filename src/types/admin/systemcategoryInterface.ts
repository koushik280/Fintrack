export interface SystemCategory {
  _id: string;
  name: string;
  isActive: boolean;
  createdAt: string;
}

export interface UserCategoryForAdmin {
  _id: string;
  name: string;
  user: { _id: string; name: string; email: string };
  isActive: boolean;
  isFlagged: boolean;
  createdAt: string;
}

export interface AdminCategoryState {
  systemCategories: SystemCategory[];
  userCategories: UserCategoryForAdmin[];
  analytics: {
    mostUsed: Array<{ _id: string; count: number }>;
    spending: Array<{ _id: string; total: number }>;
  };
  loading: boolean;
  error: string | null;
  pagination: {
    total: number;
    page: number;
    pages: number;
    limit: number;
  };

   filters: {
    search: string;
    sortBy: string;
    sortOrder: 'asc' | 'desc';
    isActive?: boolean;
  };

  // UI state for dialogs
  ui: {
    editCategoryDialogOpen: boolean;
    editingCategory: SystemCategory | null;
    editCategoryName: string;
    flagDialogOpen: boolean;
    flaggingCategory: UserCategoryForAdmin | null;
    createCategoryDialogOpen: boolean;
    newCategoryName: string;
  };
}
