import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { Modal } from '../common/Modal.tsx';
import { Input } from '../common/Input.tsx';
import { Select } from '../common/Select.tsx';
import { DatePicker } from '../common/DatePicker.tsx';
import { Button } from '../common/Button.tsx';
import { budgetApi } from '../../api/budgets.ts';
import { expenseApi } from '../../api/expenses.ts';
import { useAuthStore } from '../../store/authStore.ts';
import type { Budget, BudgetRequest } from '../../types/budget.ts';
import type { Category } from '../../types/expense.ts';

interface BudgetModalProps {
    isOpen: boolean;
    onClose: () => void;
    budget?: Budget;
    onSuccess: () => void;
}

export const BudgetModal: React.FC<BudgetModalProps> = ({
    isOpen,
    onClose,
    budget,
    onSuccess,
}) => {
    const { user } = useAuthStore();
    const [loading, setLoading] = useState(false);
    const [categories, setCategories] = useState<Category[]>([]);
    const [formData, setFormData] = useState<Partial<BudgetRequest>>({
        userId: user?.id || '',
        categoryId: '',
        amount: 0,
        period: 'MONTHLY',
        startDate: new Date().toISOString().split('T')[0],
        endDate: '',
        alertThreshold: 80,
    });

    useEffect(() => {
        if (isOpen) {
            loadCategories();
            if (budget) {
                setFormData({
                    userId: budget.userId,
                    categoryId: budget.categoryId || '',
                    amount: budget.amount,
                    period: budget.period,
                    startDate: budget.startDate,
                    endDate: budget.endDate,
                    alertThreshold: budget.alertThreshold,
                });
            } else {
                const today = new Date();
                const endDate = new Date(today);
                endDate.setMonth(endDate.getMonth() + 1);

                setFormData({
                    userId: user?.id || '',
                    categoryId: '',
                    amount: 0,
                    period: 'MONTHLY',
                    startDate: today.toISOString().split('T')[0],
                    endDate: endDate.toISOString().split('T')[0],
                    alertThreshold: 80,
                });
            }
        }
    }, [isOpen, budget, user]);

    const loadCategories = async () => {
        try {
            const data = await expenseApi.getCategories();
            setCategories(data.filter(c => c.categoryType === 'EXPENSE' || c.categoryType === 'BOTH'));
        } catch (error) {
            toast.error('Failed to load categories');
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            if (budget) {
                await budgetApi.updateBudget(budget.id, formData as BudgetRequest);
                toast.success('Budget updated successfully');
            } else {
                await budgetApi.createBudget(formData as BudgetRequest);
                toast.success('Budget created successfully');
            }
            onSuccess();
            onClose();
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Failed to save budget');
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: type === 'number' ? parseFloat(value) : value,
        }));
    };

    const handlePeriodChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const period = e.target.value as BudgetRequest['period'];
        const startDate = new Date(formData.startDate || new Date());
        const endDate = new Date(startDate);

        switch (period) {
            case 'DAILY':
                endDate.setDate(endDate.getDate() + 1);
                break;
            case 'WEEKLY':
                endDate.setDate(endDate.getDate() + 7);
                break;
            case 'MONTHLY':
                endDate.setMonth(endDate.getMonth() + 1);
                break;
            case 'QUARTERLY':
                endDate.setMonth(endDate.getMonth() + 3);
                break;
            case 'YEARLY':
                endDate.setFullYear(endDate.getFullYear() + 1);
                break;
        }

        setFormData((prev) => ({
            ...prev,
            period,
            endDate: endDate.toISOString().split('T')[0],
        }));
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={budget ? 'Edit Budget' : 'New Budget'}
            size="md"
        >
            <form onSubmit={handleSubmit} className="space-y-4">
                <Select
                    label="Category (Optional - leave empty for overall budget)"
                    name="categoryId"
                    value={formData.categoryId}
                    onChange={handleChange}
                    options={categories.map((cat) => ({
                        value: cat.id,
                        label: `${cat.icon} ${cat.name}`,
                    }))}
                />

                <Input
                    label="Budget Amount (₹)"
                    type="number"
                    name="amount"
                    value={formData.amount}
                    onChange={handleChange}
                    step="0.01"
                    min="0"
                    required
                />

                <Select
                    label="Period"
                    name="period"
                    value={formData.period}
                    onChange={handlePeriodChange}
                    options={[
                        { value: 'DAILY', label: 'Daily' },
                        { value: 'WEEKLY', label: 'Weekly' },
                        { value: 'MONTHLY', label: 'Monthly' },
                        { value: 'QUARTERLY', label: 'Quarterly' },
                        { value: 'YEARLY', label: 'Yearly' },
                    ]}
                    required
                />

                <div className="grid grid-cols-2 gap-4">
                    <DatePicker
                        label="Start Date"
                        name="startDate"
                        value={formData.startDate}
                        onChange={handleChange}
                        required
                    />

                    <DatePicker
                        label="End Date"
                        name="endDate"
                        value={formData.endDate}
                        onChange={handleChange}
                        required
                    />
                </div>

                <Input
                    label="Alert Threshold (%)"
                    type="number"
                    name="alertThreshold"
                    value={formData.alertThreshold}
                    onChange={handleChange}
                    min="0"
                    max="100"
                    required
                />

                <div className="flex justify-end space-x-3 pt-4">
                    <Button type="button" variant="secondary" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button type="submit" isLoading={loading}>
                        {budget ? 'Update' : 'Create'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
};
