import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import {
    PieChart,
    Pie,
    Cell,
    ResponsiveContainer,
    Legend,
    Tooltip,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    LineChart,
    Line,
} from 'recharts';
import { Layout } from '../../components/layout/Layout.tsx';
import { Card } from '../../components/common/Card.tsx';
import { Select } from '../../components/common/Select.tsx';
import { expenseApi } from '../../api/expenses.ts';
import { useAuthStore } from '../../store/authStore.ts';
import type { Expense, Category } from '../../types/expense.ts';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D', '#FFC658', '#FF6B9D'];

export const AnalyticsPage: React.FC = () => {
    const { user } = useAuthStore();
    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [timeRange, setTimeRange] = useState<string>('30');

    useEffect(() => {
        loadData();
    }, [timeRange]);

    const loadData = async () => {
        setLoading(true);
        try {
            const endDate = new Date();
            const startDate = new Date();
            startDate.setDate(startDate.getDate() - parseInt(timeRange));

            const [expensesData, categoriesData] = await Promise.all([
                expenseApi.getExpensesByDateRange(
                    user?.id || '',
                    startDate.toISOString().split('T')[0],
                    endDate.toISOString().split('T')[0]
                ),
                expenseApi.getCategories(),
            ]);

            setExpenses(expensesData);
            setCategories(categoriesData);
        } catch (error) {
            toast.error('Failed to load analytics data');
        } finally {
            setLoading(false);
        }
    };

    // Category breakdown data
    const categoryData = categories
        .map((category) => {
            const categoryExpenses = expenses.filter(
                (e) => e.categoryId === category.id && e.transactionType === 'EXPENSE'
            );
            const total = categoryExpenses.reduce((sum, e) => sum + e.amount, 0);
            return {
                name: category.name,
                value: total,
                icon: category.icon,
            };
        })
        .filter((item) => item.value > 0)
        .sort((a, b) => b.value - a.value);

    // Income vs Expense data
    const totalIncome = expenses
        .filter((e) => e.transactionType === 'INCOME')
        .reduce((sum, e) => sum + e.amount, 0);

    const totalExpense = expenses
        .filter((e) => e.transactionType === 'EXPENSE')
        .reduce((sum, e) => sum + e.amount, 0);

    const incomeVsExpenseData = [
        { name: 'Income', amount: totalIncome },
        { name: 'Expense', amount: totalExpense },
    ];

    // Monthly trend data
    const monthlyData = (() => {
        const grouped: { [key: string]: { income: number; expense: number } } = {};

        expenses.forEach((expense) => {
            const month = new Date(expense.transactionDate).toLocaleDateString('en-US', {
                month: 'short',
                year: 'numeric',
            });

            if (!grouped[month]) {
                grouped[month] = { income: 0, expense: 0 };
            }

            if (expense.transactionType === 'INCOME') {
                grouped[month].income += expense.amount;
            } else {
                grouped[month].expense += expense.amount;
            }
        });

        return Object.entries(grouped)
            .map(([month, data]) => ({
                month,
                income: data.income,
                expense: data.expense,
            }))
            .slice(-6); // Last 6 months
    })();

    const topCategories = categoryData.slice(0, 5);

    return (
        <Layout>
            <div className="space-y-6">
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Analytics</h1>
                        <p className="mt-2 text-sm text-gray-600">
                            Insights into your spending patterns
                        </p>
                    </div>
                    <Select
                        value={timeRange}
                        onChange={(e) => setTimeRange(e.target.value)}
                        options={[
                            { value: '7', label: 'Last 7 days' },
                            { value: '30', label: 'Last 30 days' },
                            { value: '90', label: 'Last 90 days' },
                            { value: '365', label: 'Last year' },
                        ]}
                    />
                </div>

                {loading ? (
                    <div className="text-center py-12">
                        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
                    </div>
                ) : expenses.length === 0 ? (
                    <Card>
                        <div className="text-center py-12">
                            <p className="text-gray-500">
                                No data available for the selected time range
                            </p>
                        </div>
                    </Card>
                ) : (
                    <>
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
                                <div className="text-sm font-medium text-gray-600">Net Savings</div>
                                <div className="mt-2 text-3xl font-semibold text-primary-600">
                                    ₹{(totalIncome - totalExpense).toFixed(2)}
                                </div>
                            </Card>
                        </div>

                        {/* Charts */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            {/* Category Breakdown */}
                            <Card title="Expense by Category">
                                {categoryData.length > 0 ? (
                                    <ResponsiveContainer width="100%" height={300}>
                                        <PieChart>
                                            <Pie
                                                data={categoryData}
                                                cx="50%"
                                                cy="50%"
                                                labelLine={false}
                                                label={({ name, percent }) =>
                                                    `${name}: ${(percent * 100).toFixed(0)}%`
                                                }
                                                outerRadius={80}
                                                fill="#8884d8"
                                                dataKey="value"
                                            >
                                                {categoryData.map((entry, index) => (
                                                    <Cell
                                                        key={`cell-${index}`}
                                                        fill={COLORS[index % COLORS.length]}
                                                    />
                                                ))}
                                            </Pie>
                                            <Tooltip
                                                formatter={(value: number) => `₹${value.toFixed(2)}`}
                                            />
                                        </PieChart>
                                    </ResponsiveContainer>
                                ) : (
                                    <div className="text-center py-12 text-gray-500">
                                        No expense data available
                                    </div>
                                )}
                            </Card>

                            {/* Income vs Expense */}
                            <Card title="Income vs Expense">
                                <ResponsiveContainer width="100%" height={300}>
                                    <BarChart data={incomeVsExpenseData}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="name" />
                                        <YAxis />
                                        <Tooltip formatter={(value: number) => `₹${value.toFixed(2)}`} />
                                        <Bar dataKey="amount" fill="#8884d8">
                                            {incomeVsExpenseData.map((entry, index) => (
                                                <Cell
                                                    key={`cell-${index}`}
                                                    fill={entry.name === 'Income' ? '#00C49F' : '#FF8042'}
                                                />
                                            ))}
                                        </Bar>
                                    </BarChart>
                                </ResponsiveContainer>
                            </Card>
                        </div>

                        {/* Monthly Trend */}
                        {monthlyData.length > 0 && (
                            <Card title="Monthly Trend">
                                <ResponsiveContainer width="100%" height={300}>
                                    <LineChart data={monthlyData}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="month" />
                                        <YAxis />
                                        <Tooltip formatter={(value: number) => `₹${value.toFixed(2)}`} />
                                        <Legend />
                                        <Line
                                            type="monotone"
                                            dataKey="income"
                                            stroke="#00C49F"
                                            strokeWidth={2}
                                            name="Income"
                                        />
                                        <Line
                                            type="monotone"
                                            dataKey="expense"
                                            stroke="#FF8042"
                                            strokeWidth={2}
                                            name="Expense"
                                        />
                                    </LineChart>
                                </ResponsiveContainer>
                            </Card>
                        )}

                        {/* Top Categories */}
                        <Card title="Top Spending Categories">
                            <div className="space-y-4">
                                {topCategories.map((category, index) => (
                                    <div key={category.name}>
                                        <div className="flex justify-between text-sm mb-1">
                                            <span className="font-medium">
                                                {category.icon} {category.name}
                                            </span>
                                            <span className="text-gray-600">
                                                ₹{category.value.toFixed(2)}
                                            </span>
                                        </div>
                                        <div className="w-full bg-gray-200 rounded-full h-2">
                                            <div
                                                className="h-2 rounded-full"
                                                style={{
                                                    width: `${(category.value / totalExpense) * 100}%`,
                                                    backgroundColor: COLORS[index % COLORS.length],
                                                }}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </Card>
                    </>
                )}
            </div>
        </Layout>
    );
};
