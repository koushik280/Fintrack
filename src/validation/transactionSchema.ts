import * as yup from "yup";

export const transactionSchema = yup.object({
  description: yup.string().required("Description is required"),
  amount: yup.number().required("Amount is required").positive(),
  date: yup.string().required("Date is required"),
  category: yup.string().required("Category is required"),
  type: yup
    .string()
    .oneOf(["income", "expense"] as const)
    .required("Type is required"),
  cardId: yup.string().notRequired(),
});

export type TransactionFormData = yup.InferType<typeof transactionSchema>;