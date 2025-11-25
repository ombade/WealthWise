import { apiClient } from './client.ts';
import type { Expense, ExpenseRequest, Category } from '../types/expense.ts';

export const expenseApi = {
    // Expenses
    createExpense: async (data: ExpenseRequest): Promise<Expense> => {
        const response = await apiClient.post<Expense>('/api/v1/expenses', data);
        return response.data;
    },

    getUserExpenses: async (userId: string): Promise<Expense[]> => {
        const response = await apiClient.get<Expense[]>(`/api/v1/expenses/user/${userId}`);
        return response.data;
    },

    getExpensesByDateRange: async (
        userId: string,
        startDate: string,
        endDate: string
    ): Promise<Expense[]> => {
        const response = await apiClient.get<Expense[]>(
            `/api/v1/expenses/user/${userId}/range`,
            { params: { startDate, endDate } }
        );
        return response.data;
    },

    getExpenseById: async (id: string): Promise<Expense> => {
        const response = await apiClient.get<Expense>(`/api/v1/expenses/${id}`);
        return response.data;
    },

    updateExpense: async (id: string, data: ExpenseRequest): Promise<Expense> => {
        const response = await apiClient.put<Expense>(`/api/v1/expenses/${id}`, data);
        return response.data;
    },

    deleteExpense: async (id: string): Promise<void> => {
        await apiClient.delete(`/api/v1/expenses/${id}`);
    },

    // Categories
    getCategories: async (): Promise<Category[]> => {
        const response = await apiClient.get<Category[]>('/api/v1/categories');
        return response.data;
    },

    getDefaultCategories: async (): Promise<Category[]> => {
        const response = await apiClient.get<Category[]>('/api/v1/categories/default');
        return response.data;
    },

    getCategoryById: async (id: string): Promise<Category> => {
        const response = await apiClient.get<Category>(`/api/v1/categories/${id}`);
        return response.data;
    },

    seedCategories: async (): Promise<void> => {
        await apiClient.post('/api/v1/categories/seed');
    },
};
