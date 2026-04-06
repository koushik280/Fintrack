import * as yup from 'yup';

export const cardSchema = yup.object({
  nickname: yup.string().required('Nickname is required'),
  lastFour: yup
    .string()
    .required('Last four digits are required')
    .length(4, 'Must be exactly 4 digits')
    .matches(/^\d+$/, 'Only digits allowed'),
  bank: yup.string().required('Bank name is required'),
  type: yup
    .string()
    .oneOf(['Visa', 'Mastercard', 'Amex', 'Discover'], 'Invalid card type')
    .required('Card type is required'),
  balance: yup
    .number()
    .required('Balance is required')
    .min(0, 'Balance cannot be negative'),
});

// Inferred type for form data – can be imported wherever needed
export type CardFormData = yup.InferType<typeof cardSchema>;

