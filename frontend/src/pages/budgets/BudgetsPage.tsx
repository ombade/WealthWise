import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { PlusIcon, PencilIcon, TrashIcon } from '@heroicons/react/24/outline';
import { Layout } from '../../components/layout/Layout.tsx';
import { Card } from '../../components/common/Card.tsx';
import { Button } from '../../components/common/Button.tsx';
import { BudgetModal } from '../../components/forms/BudgetModal.tsx';
import { budgetApi } from '../../api/budgets.ts';
import { useAuthStore } from '../../store/authStore.ts';
import type { Budget } from '../../types/budget.ts';

export const BudgetsPage: React.FC = () => {
    const { user } = useAuthStore();
    const [budgets, setBudgets] = useState<Budget[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedBudget, setSelectedBudget] = useState<Budget | undefined>();

    useEffect(() => {
        loadBudgets();
    }, []);

    const loadBudgets = async () => {
        setLoading(true);
        try {
            const data = await budgetApi.getUserBudgets(user?.id || '');
            setBudgets(data);
        } catch (error) {
            toast.error('Failed to load budgets');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!window.confirm('Are you sure you want to delete this budget?')) {
            return;
        }

        try {
            await budgetApi.deleteBudget(id);
            toast.success('Budget deleted successfully');
            loadBudgets();
        } catch (error) {
            toast.error('Failed to delete budget');
        }
    };

    const handleEdit = (budget: Budget) => {
        setSelectedBudget(budget);
        setIsModalOpen(true);
    };

    const handleModalClose = () => {
        setIsModalOpen(false);
        setSelectedBudget(undefined);
    };

    const getProgressColor = (percentageUsed: number, isExceeded: boolean) => {
        if (isExceeded) return 'bg-red-500';
        if (percentageUsed >= 80) return 'bg-yellow-500';
        return 'bg-green-500';
    };

    const getStatusBadge = (budget: Budget) => {
        if (budget.isExceeded) {
            return (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                    Exceeded
                </span>
            );
        }
        if (budget.percentageUsed >= budget.alertThreshold) {
            return (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                    Warning
                </span>
            );
        }
        return (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                On Track
            </span>
        );
    };

    return (
        <Layout>
            <div className="space-y-6">
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Budgets</h1>
                        <p className="mt-2 text-sm text-gray-600">
                            Track and manage your spending limits
                        </p>
                    </div>
                    <Button onClick={() => setIsModalOpen(true)}>
                        <PlusIcon className="h-5 w-5 mr-2" />
                        New Budget
                    </Button>
                </div>

                {loading ? (
                    <div className="text-center py-12">
                        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
                    </div>
                ) : budgets.length === 0 ? (
                    <Card>
                        <div className="text-center py-12">
                            <p className="text-gray-500">
                                No budgets set yet. Create your first budget to start tracking!
                            </p>
                        </div>
                    </Card>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {budgets.map((budget) => (
                            <Card key={budget.id}>
                                <div className="space-y-4">
                                    {/* Header */}
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <h3 className="text-lg font-semibold text-gray-900">
                                                {budget.categoryName || 'Overall Budget'}
                                            </h3>
                                            <p className="text-sm text-gray-500">{budget.period}</p>
                                        </div>
                                        {getStatusBadge(budget)}
                                    </div>

                                    {/* Amount Info */}
                                    <div className="space-y-2">
                                        <div className="flex justify-between text-sm">
                                            <span className="text-gray-600">Spent</span>
                                            <span className="font-semibold text-red-600">
                                                ₹{budget.spentAmount.toFixed(2)}
                                            </span>
                                        </div>
                                        <div className="flex justify-between text-sm">
                                            <span className="text-gray-600">Budget</span>
                                            <span className="font-semibold text-gray-900">
                                                ₹{budget.amount.toFixed(2)}
                                            </span>
                                        </div>
                                        <div className="flex justify-between text-sm">
                                            <span className="text-gray-600">Remaining</span>
                                            <span className="font-semibold text-green-600">
                                                ₹{budget.remainingAmount.toFixed(2)}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Progress Bar */}
                                    <div>
                                        <div className="flex justify-between text-xs text-gray-600 mb-1">
                                            <span>Progress</span>
                                            <span>{budget.percentageUsed.toFixed(1)}%</span>
                                        </div>
                                        <div className="w-full bg-gray-200 rounded-full h-2">
                                            <div
                                                className={`h-2 rounded-full transition-all ${getProgressColor(
                                                    budget.percentageUsed,
                                                    budget.isExceeded
                                                )}`}
                                                style={{
                                                    width: `${Math.min(budget.percentageUsed, 100)}%`,
                                                }}
                                            />
                                        </div>
                                    </div>

                                    {/* Date Range */}
                                    <div className="text-xs text-gray-500">
                                        {new Date(budget.startDate).toLocaleDateString()} -{' '}
                                        {new Date(budget.endDate).toLocaleDateString()}
                                    </div>

                                    {/* Actions */}
                                    <div className="flex justify-end space-x-2 pt-2 border-t border-gray-200">
                                        <button
                                            onClick={() => handleEdit(budget)}
                                            className="text-primary-600 hover:text-primary-900 text-sm font-medium"
                                        >
                                            <PencilIcon className="h-4 w-4 inline mr-1" />
                                            Edit
                                        </button>
                                        <button
                                            onClick={() => handleDelete(budget.id)}
                                            className="text-red-600 hover:text-red-900 text-sm font-medium"
                                        >
                                            <TrashIcon className="h-4 w-4 inline mr-1" />
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            </Card>
                        ))}
                    </div>
                )}
            </div>

            <BudgetModal
                isOpen={isModalOpen}
                onClose={handleModalClose}
                budget={selectedBudget}
                onSuccess={loadBudgets}
            />
        </Layout>
    );
};
