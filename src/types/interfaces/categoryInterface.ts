export interface Category {
  _id: string;
  name: string;
  type: "system" | "user";
}

export interface UserCategoryState {
  categories: Category[];
  loading: boolean;
  error: string | null;
  ui: {
    openDialog: boolean;
    editingCategory: { _id: string; name: string } | null;
    newCategoryName: string;
  };
}
