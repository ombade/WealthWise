import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { PlusIcon, PencilIcon, TrashIcon } from '@heroicons/react/24/outline';
import { Layout } from '../../components/layout/Layout.tsx';
import { Card } from '../../components/common/Card.tsx';
import { Button } from '../../components/common/Button.tsx';
import { Table } from '../../components/common/Table.tsx';
import { Select } from '../../components/common/Select.tsx';
import { DatePicker } from '../../components/common/DatePicker.tsx';
import { ExpenseModal } from '../../components/forms/ExpenseModal.tsx';
import { expenseApi } from '../../api/expenses.ts';
import { useAuthStore } from '../../store/authStore.ts';
import type { Expense, Category } from '../../types/expense.ts';

export const ExpensesPage: React.FC = () => {
    const { user } = useAuthStore();
    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedExpense, setSelectedExpense] = useState<Expense | undefined>();

    // Filters
    const [filterType, setFilterType] = useState<string>('');
    const [filterCategory, setFilterCategory] = useState<string>('');
    const [startDate, setStartDate] = useState<string>('');
    const [endDate, setEndDate] = useState<string>('');

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        setLoading(true);
        try {
            const [expensesData, categoriesData] = await Promise.all([
                expenseApi.getUserExpenses(user?.id || ''),
                expenseApi.getCategories(),
            ]);
            setExpenses(expensesData);
            setCategories(categoriesData);
        } catch (error) {
            toast.error('Failed to load expenses');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!window.confirm('Are you sure you want to delete this transaction?')) {
            return;
        }

        try {
            await expenseApi.deleteExpense(id);
            toast.success('Transaction deleted successfully');
            loadData();
        } catch (error) {
            toast.error('Failed to delete transaction');
        }
    };

    const handleEdit = (expense: Expense) => {
        setSelectedExpense(expense);
        setIsModalOpen(true);
    };

    const handleModalClose = () => {
        setIsModalOpen(false);
        setSelectedExpense(undefined);
    };

    const handleModalSuccess = () => {
        loadData();
    };

    const applyFilters = async () => {
        setLoading(true);
        try {
            let data: Expense[];

            if (startDate && endDate) {
                data = await expenseApi.getExpensesByDateRange(
                    user?.id || '',
                    startDate,
                    endDate
                );
            } else {
                data = await expenseApi.getUserExpenses(user?.id || '');
            }

            // Apply client-side filters
            let filtered = data;

            if (filterType) {
                filtered = filtered.filter((e) => e.transactionType === filterType);
            }

            if (filterCategory) {
                filtered = filtered.filter((e) => e.categoryId === filterCategory);
            }

            setExpenses(filtered);
        } catch (error) {
            toast.error('Failed to filter expenses');
        } finally {
            setLoading(false);
        }
    };

    const clearFilters = () => {
        setFilterType('');
        setFilterCategory('');
        setStartDate('');
        setEndDate('');
        loadData();
    };

    const columns = [
        {
            header: 'Date',
            accessor: (row: Expense) => new Date(row.transactionDate).toLocaleDateString(),
        },
        {
            header: 'Description',
            accessor: 'description' as keyof Expense,
        },
        {
            header: 'Category',
            accessor: (row: Expense) => (
                <span className="inline-flex items-center">
                    {categories.find((c) => c.id === row.categoryId)?.icon} {row.categoryName}
                </span>
            ),
        },
        {
            header: 'Type',
            accessor: (row: Expense) => (
                <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${row.transactionType === 'INCOME'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                >
                    {row.transactionType}
                </span>
            ),
        },
        {
            header: 'Amount',
            accessor: (row: Expense) => (
                <span
                    className={`font-semibold ${row.transactionType === 'INCOME' ? 'text-green-600' : 'text-red-600'
                        }`}
                >
                    {row.transactionType === 'INCOME' ? '+' : '-'}₹{row.amount.toFixed(2)}
                </span>
            ),
        },
        {
            header: 'Payment',
            accessor: (row: Expense) => row.paymentMethod || '-',
        },
        {
            header: 'Actions',
            accessor: (row: Expense) => (
                <div className="flex space-x-2">
                    <button
                        onClick={() => handleEdit(row)}
                        className="text-primary-600 hover:text-primary-900"
                    >
                        <PencilIcon className="h-5 w-5" />
                    </button>
                    <button
                        onClick={() => handleDelete(row.id)}
                        className="text-red-600 hover:text-red-900"
                    >
                        <TrashIcon className="h-5 w-5" />
                    </button>
                </div>
            ),
        },
    ];

    const totalIncome = expenses
        .filter((e) => e.transactionType === 'INCOME')
        .reduce((sum, e) => sum + e.amount, 0);

    const totalExpense = expenses
        .filter((e) => e.transactionType === 'EXPENSE')
        .reduce((sum, e) => sum + e.amount, 0);

    return (
        <Layout>
            <div className="space-y-6">
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Transactions</h1>
                        <p className="mt-2 text-sm text-gray-600">
                            Manage your income and expenses
                        </p>
                    </div>
                    <Button onClick={() => setIsModalOpen(true)}>
                        <PlusIcon className="h-5 w-5 mr-2" />
                        New Transaction
                    </Button>
                </div>

                {/* Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Card>
                        <div className="text-sm font-medium text-gray-600">Total Income</div>
                        <div className="mt-2 text-3xl font-semibold text-green-600">
                            ₹{totalIncome.toFixed(2)}
                        </div>
                    </Card>
                    <Card>
                        <div className="text-sm font-medium text-gray-600">Total Expenses</div>
                        <div className="mt-2 text-3xl font-semibold text-red-600">
                            ₹{totalExpense.toFixed(2)}
                        </div>
                    </Card>
                    <Card>
                        <div className="text-sm font-medium text-gray-600">Net Balance</div>
                        <div className="mt-2 text-3xl font-semibold text-primary-600">
                            ₹{(totalIncome - totalExpense).toFixed(2)}
                        </div>
                    </Card>
                </div>

                {/* Filters */}
                <Card title="Filters">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <Select
                            label="Type"
                            value={filterType}
                            onChange={(e) => setFilterType(e.target.value)}
                            options={[
                                { value: 'INCOME', label: 'Income' },
                                { value: 'EXPENSE', label: 'Expense' },
                            ]}
                        />
                        <Select
                            label="Category"
                            value={filterCategory}
                            onChange={(e) => setFilterCategory(e.target.value)}
                            options={categories.map((cat) => ({
                                value: cat.id,
                                label: `${cat.icon} ${cat.name}`,
                            }))}
                        />
                        <DatePicker
                            label="Start Date"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                        />
                        <DatePicker
                            label="End Date"
                            value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                        />
                    </div>
                    <div className="mt-4 flex space-x-3">
                        <Button onClick={applyFilters}>Apply Filters</Button>
                        <Button variant="secondary" onClick={clearFilters}>
                            Clear
                        </Button>
                    </div>
                </Card>

                {/* Transactions Table */}
                <Card title="All Transactions">
                    {loading ? (
                        <div className="text-center py-12">
                            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
                        </div>
                    ) : (
                        <Table
                            data={expenses}
                            columns={columns}
                            emptyMessage="No transactions yet. Create your first transaction!"
                        />
                    )}
                </Card>
            </div>

            <ExpenseModal
                isOpen={isModalOpen}
                onClose={handleModalClose}
                expense={selectedExpense}
                onSuccess={handleModalSuccess}
            />
        </Layout>
    );
};
