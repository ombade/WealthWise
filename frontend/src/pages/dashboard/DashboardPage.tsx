import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { Card } from '../../components/common/Card.tsx';
import { Layout } from '../../components/layout/Layout.tsx';
import { expenseApi } from '../../api/expenses.ts';
import { budgetApi } from '../../api/budgets.ts';
import { useAuthStore } from '../../store/authStore.ts';
import type { Expense } from '../../types/expense.ts';
import type { Budget } from '../../types/budget.ts';

export const DashboardPage: React.FC = () => {
    const { user } = useAuthStore();
    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [budgets, setBudgets] = useState<Budget[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        setLoading(true);
        try {
            const [expensesData, budgetsData] = await Promise.all([
                expenseApi.getUserExpenses(user?.id || ''),
                budgetApi.getUserBudgets(user?.id || ''),
            ]);
            setExpenses(expensesData);
            setBudgets(budgetsData);
        } catch (error) {
            toast.error('Failed to load dashboard data');
        } finally {
            setLoading(false);
        }
    };

    const totalIncome = expenses
        .filter((e) => e.transactionType === 'INCOME')
        .reduce((sum, e) => sum + e.amount, 0);

    const totalExpense = expenses
        .filter((e) => e.transactionType === 'EXPENSE')
        .reduce((sum, e) => sum + e.amount, 0);

    const netBalance = totalIncome - totalExpense;

    const recentTransactions = expenses.slice(0, 5);

    return (
        <Layout>
            <div className="space-y-6">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
                    <p className="mt-2 text-sm text-gray-600">
                        Overview of your financial health
                    </p>
                </div>

                {loading ? (
                    <div className="text-center py-12">
                        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
                    </div>
                ) : (
                    <>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <Card>
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm font-medium text-gray-600">Total Income</p>
                                        <p className="mt-2 text-3xl font-semibold text-green-600">
                                            ₹{totalIncome.toFixed(2)}
                                        </p>
                                    </div>
                                    <div className="p-3 bg-green-100 rounded-full">
                                        <svg className="h-8 w-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                        </svg>
                                    </div>
                                </div>
                            </Card>

                            <Card>
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm font-medium text-gray-600">Total Expenses</p>
                                        <p className="mt-2 text-3xl font-semibold text-red-600">
                                            ₹{totalExpense.toFixed(2)}
                                        </p>
                                    </div>
                                    <div className="p-3 bg-red-100 rounded-full">
                                        <svg className="h-8 w-8 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                                        </svg>
                                    </div>
                                </div>
                            </Card>

                            <Card>
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm font-medium text-gray-600">Net Balance</p>
                                        <p className={`mt-2 text-3xl font-semibold ${netBalance >= 0 ? 'text-primary-600' : 'text-red-600'}`}>
                                            ₹{netBalance.toFixed(2)}
                                        </p>
                                    </div>
                                    <div className="p-3 bg-primary-100 rounded-full">
                                        <svg className="h-8 w-8 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                    </div>
                                </div>
                            </Card>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            <Card title="Recent Transactions">
                                {recentTransactions.length === 0 ? (
                                    <div className="text-center py-8">
                                        <p className="text-gray-500">No transactions yet</p>
                                        <Link to="/expenses" className="text-primary-600 hover:text-primary-700 text-sm font-medium mt-2 inline-block">
                                            Create your first transaction →
                                        </Link>
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        {recentTransactions.map((transaction) => (
                                            <div key={transaction.id} className="flex justify-between items-center py-2 border-b border-gray-100 last:border-0">
                                                <div>
                                                    <p className="font-medium text-gray-900">{transaction.description}</p>
                                                    <p className="text-sm text-gray-500">{transaction.categoryName}</p>
                                                </div>
                                                <div className="text-right">
                                                    <p className={`font-semibold ${transaction.transactionType === 'INCOME' ? 'text-green-600' : 'text-red-600'}`}>
                                                        {transaction.transactionType === 'INCOME' ? '+' : '-'}₹{transaction.amount.toFixed(2)}
                                                    </p>
                                                    <p className="text-xs text-gray-500">
                                                        {new Date(transaction.transactionDate).toLocaleDateString()}
                                                    </p>
                                                </div>
                                            </div>
                                        ))}
                                        <Link to="/expenses" className="text-primary-600 hover:text-primary-700 text-sm font-medium block text-center pt-2">
                                            View all transactions →
                                        </Link>
                                    </div>
                                )}
                            </Card>

                            <Card title="Budget Overview">
                                {budgets.length === 0 ? (
                                    <div className="text-center py-8">
                                        <p className="text-gray-500">No budgets set</p>
                                        <Link to="/budgets" className="text-primary-600 hover:text-primary-700 text-sm font-medium mt-2 inline-block">
                                            Create your first budget →
                                        </Link>
                                    </div>
                                ) : (
                                    <div className="space-y-4">
                                        {budgets.slice(0, 3).map((budget) => (
                                            <div key={budget.id}>
                                                <div className="flex justify-between text-sm mb-1">
                                                    <span className="font-medium">{budget.categoryName || 'Overall'}</span>
                                                    <span className="text-gray-600">
                                                        ₹{budget.spentAmount.toFixed(0)} / ₹{budget.amount.toFixed(0)}
                                                    </span>
                                                </div>
                                                <div className="w-full bg-gray-200 rounded-full h-2">
                                                    <div
                                                        className={`h-2 rounded-full ${budget.isExceeded
                                                            ? 'bg-red-500'
                                                            : budget.percentageUsed >= budget.alertThreshold
                                                                ? 'bg-yellow-500'
                                                                : 'bg-green-500'
                                                            }`}
                                                        style={{ width: `${Math.min(budget.percentageUsed, 100)}%` }}
                                                    />
                                                </div>
                                            </div>
                                        ))}
                                        <Link to="/budgets" className="text-primary-600 hover:text-primary-700 text-sm font-medium block text-center pt-2">
                                            View all budgets →
                                        </Link>
                                    </div>
                                )}
                            </Card>
                        </div>
                    </>
                )}
            </div>
        </Layout>
    );
};
