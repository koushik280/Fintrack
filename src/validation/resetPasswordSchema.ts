import * as yup from 'yup';

export const schema=yup.object({
    newpassword: yup.string().required('Password is required').min(6, 'Password must be at least 6 characters') ,
    confirmpassword: yup
        .string()
        .required('Confirm password is required')
        .oneOf([yup.ref('newpassword')], 'Passwords must match'),
})

export type ResetPasswordSchema=yup.InferType<typeof schema>