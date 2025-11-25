import * as Yup from 'yup';

export const loginSchema = Yup.object({
    email: Yup.string()
        .email('Invalid email address')
        .required('Email is required'),
    password: Yup.string()
        .min(8, 'Password must be at least 8 characters')
        .required('Password is required'),
});

export const registerSchema = Yup.object({
    email: Yup.string()
        .email('Invalid email address')
        .required('Email is required'),
    password: Yup.string()
        .min(8, 'Password must be at least 8 characters')
        .required('Password is required'),
    firstName: Yup.string()
        .required('First name is required'),
    lastName: Yup.string()
        .required('Last name is required'),
    phoneNumber: Yup.string()
        .matches(/^[0-9+\-\s()]*$/, 'Invalid phone number'),
});

export const expenseSchema = Yup.object({
    categoryId: Yup.string()
        .required('Category is required'),
    amount: Yup.number()
        .min(0.01, 'Amount must be greater than 0')
        .required('Amount is required'),
    description: Yup.string()
        .max(255, 'Description must not exceed 255 characters')
        .required('Description is required'),
    transactionDate: Yup.date()
        .max(new Date(), 'Transaction date cannot be in the future')
        .required('Transaction date is required'),
    transactionType: Yup.string()
        .oneOf(['INCOME', 'EXPENSE'], 'Invalid transaction type')
        .required('Transaction type is required'),
});

export const budgetSchema = Yup.object({
    categoryId: Yup.string(),
    amount: Yup.number()
        .min(1, 'Budget amount must be at least 1')
        .required('Amount is required'),
    period: Yup.string()
        .oneOf(['DAILY', 'WEEKLY', 'MONTHLY', 'QUARTERLY', 'YEARLY'], 'Invalid period')
        .required('Period is required'),
    startDate: Yup.date()
        .required('Start date is required'),
    endDate: Yup.date()
        .min(Yup.ref('startDate'), 'End date must be after start date')
        .required('End date is required'),
    alertThreshold: Yup.number()
        .min(0, 'Alert threshold must be between 0 and 100')
        .max(100, 'Alert threshold must be between 0 and 100'),
});
