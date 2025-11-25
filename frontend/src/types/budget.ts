export interface Budget {
    id: string;
    userId: string;
    categoryId?: string;
    categoryName: string;
    amount: number;
    spentAmount: number;
    remainingAmount: number;
    percentageUsed: number;
    period: 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'QUARTERLY' | 'YEARLY';
    startDate: string;
    endDate: string;
    alertThreshold: number;
    isActive: boolean;
    isExceeded: boolean;
}

export interface BudgetRequest {
    userId: string;
    categoryId?: string;
    amount: number;
    period: 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'QUARTERLY' | 'YEARLY';
    startDate: string;
    endDate: string;
    alertThreshold?: number;
}
