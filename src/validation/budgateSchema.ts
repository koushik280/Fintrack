import * as yup from "yup";
export const budgetSchema = yup.object({
  category: yup.string().required("Category is required"),
  month: yup.string().required("Month is required"),
  amount: yup
    .number()
    .required("Amount is required")
    .positive("Amount must be positive"),
});

export type BudgetFormData = yup.InferType<typeof budgetSchema>;
