import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { fetchTransactionOccurrences, fetchTransactionOccurrencesForMonth, clearAllCaches } from '@/services/transactionService';
import { TransactionOccurrence } from '@/types/transactions';
import { calculateDailyAverage } from '@/utils/transactionUtils';
import { useAuth } from './AuthContext';

interface TransactionContextData {
  transactions: TransactionOccurrence[];
  loading: boolean;
  error: string | null;
  dailyAverage: number;
  refreshTransactions: () => Promise<void>;
  selectedYear: number;
  selectedMonth: number; // 0-11
  setSelectedMonth: (year: number, month: number) => Promise<void>;
}

const TransactionContext = createContext<TransactionContextData>({} as TransactionContextData);

export function TransactionProvider({ children }: { children: ReactNode }) {
  const [transactions, setTransactions] = useState<TransactionOccurrence[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dailyAverage, setDailyAverage] = useState(0);
  const { user } = useAuth();
  const now = new Date();
  const [selectedYear, setSelectedYear] = useState<number>(now.getFullYear());
  const [selectedMonth, setSelectedMonthState] = useState<number>(now.getMonth()); // 0-11

  const loadTransactions = async (year = selectedYear, month = selectedMonth) => {
    try {
      setLoading(true);
      const occurrences = await fetchTransactionOccurrencesForMonth(year, month);
      setTransactions(occurrences);
      const calculatedAverage = calculateDailyAverage(occurrences);
      setDailyAverage(calculatedAverage);
    } catch (err) {
      console.error("Failed to load transactions:", err);
      setError("Falha ao carregar transações. Tente novamente mais tarde.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      clearAllCaches();
      loadTransactions();
    } else {
      setTransactions([]);
      setDailyAverage(0);
      setError(null);
    }
  }, [user]);

  const refreshTransactions = async () => {
    clearAllCaches();
    await loadTransactions();
  };

  const setSelectedMonth = async (year: number, month: number) => {
    setSelectedYear(year);
    setSelectedMonthState(month);
    await loadTransactions(year, month);
  };

  return (
    <TransactionContext.Provider
      value={{
        transactions,
        loading,
        error,
        dailyAverage,
        refreshTransactions,
        selectedYear,
        selectedMonth,
        setSelectedMonth,
      }}
    >
      {children}
    </TransactionContext.Provider>
  );
}

export const useTransactions = () => useContext(TransactionContext);


