import React, { useEffect, useState } from 'react';
import SummaryCard from './SummaryCard';
import { calculateFixedTransactionsPercentage, calculateTotalFixedTransactions, formatCurrency } from '@/utils/transactionUtils';
import { useTransactions } from '@/context/TransactionContext';
import { useCategories } from '@/context/CategoryContext';
import { Loader2 } from "lucide-react";
import { getLucideIconByName } from '@/components/icons/IconRegistry';
import { TransactionOccurrence } from '@/types/transactions';

const SummarySection = () => {
    const { transactions: expenses, loading, error, dailyAverage } = useTransactions();
    const { categories } = useCategories();
    type SummaryItem = {
        id: string;
        title: string;
        value: string;
        icon: string;
        change?: { value: string; isPositive: boolean; percentage?: number };
        progress?: number;
        subtext?: string;
        subtextIcon?: string | null;
    };
    const [summaryData, setSummaryData] = useState<SummaryItem[]>([]);
    
    useEffect(() => {
        const loadData = async () => {
            try {
                const totalSpent = expenses
                    .filter(e => e.flow !== 'in')
                    .reduce((sum, expense) => sum + Number(expense.installment_value), 0);
                
                const totalIncome = expenses
                    .filter(e => e.flow === 'in')
                    .reduce((sum, expense) => sum + Number(expense.installment_value), 0);
                
                const net = totalIncome - totalSpent;

                const installmentOutTotal = expenses
                    .filter(e => e.recurrence_type === 'installments' && e.flow !== 'in')
                    .reduce((sum, e) => sum + Number(e.installment_value), 0);
                const installmentOutPercentage = totalSpent > 0 ? (installmentOutTotal / totalSpent) * 100 : 0;
                
                const outOnly = expenses.filter(e => e.flow !== 'in');
                const biggestExpenseItem: TransactionOccurrence | null = outOnly.length > 0
                    ? outOnly.reduce((max, e) => Number(e.installment_value) > Number(max.installment_value) ? e : max, outOnly[0])
                    : null;
                
                const fixedExpensesTotal = calculateTotalFixedTransactions(expenses.filter(e => e.flow !== 'in'));
                const fixedExpensesPercentage = calculateFixedTransactionsPercentage(expenses.filter(e => e.flow !== 'in'));
                
                const summary = [
                    {
                        id: 'income',
                        title: 'Total recebido',
                        value: formatCurrency(totalIncome),
                        icon: 'wallet'
                    },
                    {
                        id: 'spent',
                        title: 'Total gasto',
                        value: formatCurrency(totalSpent),
                        icon: 'trending-down'
                    },
                    {
                        id: 'net',
                        title: 'Balanço do mês',
                        value: formatCurrency(net),
                        icon: 'line-chart'
                    },
                    {
                        id: 'average',
                        title: 'Média diária de gastos',
                        value: formatCurrency(dailyAverage),
                        icon: 'chart-pie'
                    },
                    {
                        id: 'categories',
                        title: 'Categorias cadastradas',
                        value: String(categories.length || 0),
                        icon: 'tags'
                    },
                    {
                        id: 'biggest',
                        title: 'Maior despesa',
                        value: formatCurrency(Number(biggestExpenseItem?.installment_value || 0)),
                        subtext: biggestExpenseItem ? `${biggestExpenseItem.category_name || 'Desconhecido'} em ${new Date(biggestExpenseItem.due_date).toLocaleDateString('pt-BR')}` : undefined,
                        subtextIcon: biggestExpenseItem?.category_icon || 'circle',
                        icon: 'alert-triangle'
                    },
                    {
                        id: 'fixed',
                        title: 'Despesas fixas',
                        value: formatCurrency(fixedExpensesTotal),
                        subtext: `${Math.round(fixedExpensesPercentage)}% do total gasto`,
                        icon: 'receipt',
                        progress: Math.round(fixedExpensesPercentage)
                    },
                    {
                        id: 'installments',
                        title: 'Despesas parceladas',
                        value: formatCurrency(installmentOutTotal),
                        subtext: `${Math.round(installmentOutPercentage)}% do total gasto`,
                        icon: 'credit-card',
                        progress: Math.round(installmentOutPercentage)
                    }
                ];
                
                setSummaryData(summary);
                
            } catch (err) {
                console.error("Failed to load summary:", err);
            }
        };

        loadData();
    }, [expenses, dailyAverage, categories.length]);

    const getIconComponent = (iconName: string) => {
        const Icon = getLucideIconByName(iconName);
        return <Icon className="h-5 w-5" />;
    };

    if (error) {
        return (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <div className="col-span-full bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl p-5 text-center">
                    <p className="text-red-500">{error}</p>
                </div>
            </div>
        );
    }

    if (loading) {
        return (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <div className="col-span-full flex justify-center items-center h-40">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {summaryData.map(item => (
                <SummaryCard
                    key={item.id}
                    title={item.title}
                    value={item.value}
                    change={item.change}
                    icon={getIconComponent(item.icon)}
                    progress={item.progress}
                    subtext={item.subtext}
                    subtextIcon={item.subtextIcon ? getIconComponent(item.subtextIcon) : undefined}
                    color={item.id === 'spent' ? 'info' :
                        item.id === 'net' ? 'purple' :
                        item.id === 'average' ? 'warning' :
                        item.id === 'biggest' ? 'danger' :
                        item.id === 'fixed' ? 'success' : 'primary'}
                    colorizeValue={item.id === 'net'}
                />
            ))}
        </div>
    );
};

export default SummarySection;
