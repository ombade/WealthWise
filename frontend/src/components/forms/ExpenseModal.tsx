import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { Modal } from '../common/Modal.tsx';
import { Input } from '../common/Input.tsx';
import { Select } from '../common/Select.tsx';
import { DatePicker } from '../common/DatePicker.tsx';
import { Button } from '../common/Button.tsx';
import { expenseApi } from '../../api/expenses.ts';
import { useAuthStore } from '../../store/authStore.ts';
import type { Expense, ExpenseRequest, Category } from '../../types/expense.ts';

interface ExpenseModalProps {
    isOpen: boolean;
    onClose: () => void;
    expense?: Expense;
    onSuccess: () => void;
}

export const ExpenseModal: React.FC<ExpenseModalProps> = ({
    isOpen,
    onClose,
    expense,
    onSuccess,
}) => {
    const { user } = useAuthStore();
    const [loading, setLoading] = useState(false);
    const [categories, setCategories] = useState<Category[]>([]);
    const [formData, setFormData] = useState<Partial<ExpenseRequest>>({
        userId: user?.id || '',
        categoryId: '',
        amount: 0,
        description: '',
        transactionDate: new Date().toISOString().split('T')[0],
        transactionType: 'EXPENSE',
        paymentMethod: '',
        notes: '',
        isRecurring: false,
        recurringFrequency: undefined,
    });

    useEffect(() => {
        if (isOpen) {
            loadCategories();
            if (expense) {
                setFormData({
                    userId: expense.userId,
                    categoryId: expense.categoryId,
                    amount: expense.amount,
                    description: expense.description,
                    transactionDate: expense.transactionDate,
                    transactionType: expense.transactionType,
                    paymentMethod: expense.paymentMethod || '',
                    notes: expense.notes || '',
                    isRecurring: expense.isRecurring || false,
                    recurringFrequency: expense.recurringFrequency,
                });
            } else {
                setFormData({
                    userId: user?.id || '',
                    categoryId: '',
                    amount: 0,
                    description: '',
                    transactionDate: new Date().toISOString().split('T')[0],
                    transactionType: 'EXPENSE',
                    paymentMethod: '',
                    notes: '',
                    isRecurring: false,
                    recurringFrequency: undefined,
                });
            }
        }
    }, [isOpen, expense, user]);

    const loadCategories = async () => {
        try {
            const data = await expenseApi.getCategories();
            setCategories(data);
        } catch (error) {
            toast.error('Failed to load categories');
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            if (expense) {
                await expenseApi.updateExpense(expense.id, formData as ExpenseRequest);
                toast.success('Expense updated successfully');
            } else {
                await expenseApi.createExpense(formData as ExpenseRequest);
                toast.success('Expense created successfully');
            }
            onSuccess();
            onClose();
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Failed to save expense');
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
    ) => {
        const { name, value, type } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]:
                type === 'number'
                    ? parseFloat(value)
                    : type === 'checkbox'
                        ? (e.target as HTMLInputElement).checked
                        : value,
        }));
    };

    const filteredCategories = categories.filter(
        (cat) =>
            cat.categoryType === formData.transactionType || cat.categoryType === 'BOTH'
    );

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={expense ? 'Edit Transaction' : 'New Transaction'}
            size="lg"
        >
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <Select
                        label="Type"
                        name="transactionType"
                        value={formData.transactionType}
                        onChange={handleChange}
                        options={[
                            { value: 'EXPENSE', label: 'Expense' },
                            { value: 'INCOME', label: 'Income' },
                        ]}
                        required
                    />

                    <Select
                        label="Category"
                        name="categoryId"
                        value={formData.categoryId}
                        onChange={handleChange}
                        options={filteredCategories.map((cat) => ({
                            value: cat.id,
                            label: `${cat.icon} ${cat.name}`,
                        }))}
                        required
                    />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <Input
                        label="Amount (₹)"
                        type="number"
                        name="amount"
                        value={formData.amount}
                        onChange={handleChange}
                        step="0.01"
                        min="0"
                        required
                    />

                    <DatePicker
                        label="Date"
                        name="transactionDate"
                        value={formData.transactionDate}
                        onChange={handleChange}
                        required
                    />
                </div>

                <Input
                    label="Description"
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    required
                />

                <Input
                    label="Payment Method"
                    name="paymentMethod"
                    value={formData.paymentMethod}
                    onChange={handleChange}
                    placeholder="e.g., Cash, Credit Card, UPI"
                />

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Notes
                    </label>
                    <textarea
                        name="notes"
                        value={formData.notes}
                        onChange={handleChange}
                        rows={3}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                    />
                </div>

                <div className="flex items-center space-x-4">
                    <label className="flex items-center">
                        <input
                            type="checkbox"
                            name="isRecurring"
                            checked={formData.isRecurring}
                            onChange={handleChange}
                            className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                        />
                        <span className="ml-2 text-sm text-gray-700">Recurring</span>
                    </label>

                    {formData.isRecurring && (
                        <Select
                            name="recurringFrequency"
                            value={formData.recurringFrequency || ''}
                            onChange={handleChange}
                            options={[
                                { value: 'DAILY', label: 'Daily' },
                                { value: 'WEEKLY', label: 'Weekly' },
                                { value: 'MONTHLY', label: 'Monthly' },
                                { value: 'YEARLY', label: 'Yearly' },
                            ]}
                        />
                    )}
                </div>

                <div className="flex justify-end space-x-3 pt-4">
                    <Button type="button" variant="secondary" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button type="submit" isLoading={loading}>
                        {expense ? 'Update' : 'Create'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
};
