
import React, { useMemo } from 'react';
import ChartBox from './ChartBox';
import { ChartPie, Loader2 } from "lucide-react";
import { calculateCategoryDistribution } from '@/utils/transactionUtils';
import { useTransactions } from '@/context/TransactionContext';

type ChartsSectionProps = {
    healthMetrics: Array<{
        title: string;
        value: string;
        percentage: number;
        color: string;
    }>;
};

const ChartsSection = ({ healthMetrics }: ChartsSectionProps) => {
    const { transactions: expenses, loading, error } = useTransactions();

    const filtered = useMemo(() => {
        if (expenses.length === 0) return [];
        const now = new Date();
        const start = new Date(now.getFullYear(), now.getMonth(), 1);
        const end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
        return expenses.filter(o => {
            const d = new Date(o.due_date || o.created_at || '');
            return d >= start && d <= end;
        });
    }, [expenses]);

    const categoryData = useMemo(() => calculateCategoryDistribution(filtered), [filtered]);

    return (
        <div className="grid grid-cols-1 gap-6 mb-8">
            <div className="lg:col-span-2 bg-white dark:bg-dark-card rounded-xl shadow-sm p-5 border border-gray-100 dark:border-gray-700">
                <div className="flex items-center gap-2 mb-4">
                    <div className="p-2 rounded-full bg-purple-100 dark:bg-purple-900/30 text-purple-500">
                        <ChartPie className="h-5 w-5" />
                    </div>
                    <h2 className="font-semibold text-lg">Distribuição de Despesas (Mês)</h2>
                </div>
                {loading ? (
                    <div className="flex justify-center items-center h-[300px]">
                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    </div>
                ) : error ? (
                    <div className="flex justify-center items-center h-[300px]">
                        <p className="text-red-500">{error}</p>
                    </div>
                ) : categoryData.length === 0 ? (
                    <div className="flex justify-center items-center h-[300px]">
                        <p className="text-gray-500">Não há dados suficientes para exibir o gráfico</p>
                    </div>
                ) : (
                    <div className="h-80">
                        <ChartBox data={categoryData} />
                    </div>
                )}
            </div>
        </div>
    );
};

export default ChartsSection;
