import { apiClient } from './client.ts';
import type { Budget, BudgetRequest } from '../types/budget.ts';

export const budgetApi = {
    createBudget: async (data: BudgetRequest): Promise<Budget> => {
        const response = await apiClient.post<Budget>('/api/v1/budgets', data);
        return response.data;
    },

    getUserBudgets: async (userId: string): Promise<Budget[]> => {
        const response = await apiClient.get<Budget[]>(`/api/v1/budgets/user/${userId}`);
        return response.data;
    },

    getBudgetById: async (id: string): Promise<Budget> => {
        const response = await apiClient.get<Budget>(`/api/v1/budgets/${id}`);
        return response.data;
    },

    updateBudget: async (id: string, data: BudgetRequest): Promise<Budget> => {
        const response = await apiClient.put<Budget>(`/api/v1/budgets/${id}`, data);
        return response.data;
    },

    deleteBudget: async (id: string): Promise<void> => {
        await apiClient.delete(`/api/v1/budgets/${id}`);
    },
};
