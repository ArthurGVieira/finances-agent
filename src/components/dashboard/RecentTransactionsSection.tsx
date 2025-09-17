import React, { useState, useEffect } from 'react';
import TransactionsList from './TransactionsList';
import { convertToTransactionListItem } from '@/utils/transactionUtils';
import { Loader2 } from 'lucide-react';
import { useTransactions } from '@/context/TransactionContext';
import { useIsMobile } from '@/hooks/use-mobile';

const RecentTransactionsSection = () => {
    const { transactions: allTransactions, loading, error, dailyAverage } = useTransactions();
    const [formattedExpenses, setFormattedExpenses] = useState<any[]>([]);
    const isMobile = useIsMobile();
    
    useEffect(() => {
        if (allTransactions.length > 0) {
            const sortedOccurrences = [...allTransactions]
                .sort((a, b) => {
                    const dateA = a.created_at ? new Date(a.created_at).getTime() : 0;
                    const dateB = b.created_at ? new Date(b.created_at).getTime() : 0;
                    return dateB - dateA;
                })
                .slice(0, isMobile ? 3 : 5);
                
            const processed = sortedOccurrences.map(expense => 
                convertToTransactionListItem(expense as any, dailyAverage)
            );
            
            setFormattedExpenses(processed);
        }
    }, [allTransactions, dailyAverage, isMobile]);

    if (error) {
        return (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 mb-6 sm:mb-8">
                <div className="lg:col-span-2 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl p-4 sm:p-5 text-center">
                    <p className="text-red-500">{error}</p>
                </div>
                <div></div>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 lg:grid-cols-1 gap-4 sm:gap-6 mb-6 sm:mb-8">
            <div className="lg:col-span-2">
                {loading ? (
                    <div className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl p-4 sm:p-5 flex justify-center items-center h-48 sm:h-60">
                        <Loader2 className="h-6 w-6 sm:h-8 sm:w-8 animate-spin text-primary" strokeWidth={1.5} />
                    </div>
                ) : (
                    <TransactionsList transactions={formattedExpenses} />
                )}
            </div>
            <div>
            </div>
        </div>
    );
};

export default RecentTransactionsSection; 