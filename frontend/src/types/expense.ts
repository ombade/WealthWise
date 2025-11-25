export interface Expense {
    id: string;
    userId: string;
    categoryId: string;
    categoryName: string;
    amount: number;
    description: string;
    transactionDate: string;
    transactionType: 'INCOME' | 'EXPENSE';
    paymentMethod?: string;
    notes?: string;
    isRecurring?: boolean;
    recurringFrequency?: 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'YEARLY';
    createdAt: string;
    updatedAt: string;
}

export interface ExpenseRequest {
    userId: string;
    categoryId: string;
    amount: number;
    description: string;
    transactionDate: string;
    transactionType: 'INCOME' | 'EXPENSE';
    paymentMethod?: string;
    notes?: string;
    isRecurring?: boolean;
    recurringFrequency?: 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'YEARLY';
}

export interface Category {
    id: string;
    name: string;
    description: string;
    icon: string;
    color: string;
    categoryType: 'INCOME' | 'EXPENSE' | 'BOTH';
    isDefault: boolean;
}
