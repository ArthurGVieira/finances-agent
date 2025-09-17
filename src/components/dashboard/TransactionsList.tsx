import React from 'react';
import { FileText, Activity, DollarSign } from 'lucide-react';
import { getLucideIconByName } from '@/components/icons/IconRegistry';
import { useIsMobile } from '@/hooks/use-mobile';

type TransactionItem = {
    id: string;
    description: string;
    amount: number;
    category: {
        name: string;
        color: string;
        icon: string;
    };
    date: string;
    paymentMethod: string;
    status?: 'average' | 'above' | 'below' | 'slightly-above';
    installmentInfo?: string;
};

type TransactionsListProps = {
    transactions: TransactionItem[];
};

const statusText = {
    'average': { text: 'Na média', className: 'text-success', icon: <Activity className="h-3 w-3 mr-1" /> },
    'above': { text: 'Acima da média', className: 'text-danger', icon: <DollarSign className="h-3 w-3 mr-1" /> },
    'below': { text: 'Abaixo da média', className: 'text-success', icon: <DollarSign className="h-3 w-3 mr-1" /> },
    'slightly-above': { text: 'Pouco acima', className: 'text-warning', icon: <Activity className="h-3 w-3 mr-1" /> },
};

const TransactionsList = ({ transactions }: TransactionsListProps) => {
    const isMobile = useIsMobile();
    
    const getIconComponent = (iconName: string) => {
        const iconSize = isMobile ? "h-4 w-4" : "h-5 w-5";
        const Icon = getLucideIconByName(iconName);
        return <Icon className={iconSize} strokeWidth={1.5} />;
    };

    return (
        <div className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl shadow-md hover:shadow-lg transition-all p-4 sm:p-5">
            <div className="flex items-center gap-2 mb-4">
                <div className="p-2 rounded-full bg-green-100 dark:bg-green-900/30 text-green-500">
                    <FileText className={isMobile ? "h-4 w-4" : "h-5 w-5"} strokeWidth={1.5} />
                </div>
                <h2 className="font-semibold text-lg sm:text-xl">Transações recentes</h2>
            </div>

            <div className="space-y-2 sm:space-y-3 max-h-72 sm:max-h-96 overflow-y-auto scrollbar-hide pr-2">
                {transactions.length === 0 ? (
                    <p className="text-center text-gray-500 py-4 sm:py-6">Nenhuma transação encontrada para este mês.</p>
                ) : (
                    transactions.map((expense) => (
                        <div key={expense.id} className="flex items-center justify-between p-3 sm:p-3.5 bg-white hover:bg-gray-50 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-lg transition group shadow-sm border border-gray-100 dark:border-gray-700">
                            <div className="flex items-center">
                                <div className={`p-2 sm:p-3 rounded-lg mr-2 sm:mr-3 shadow-md`} style={{
                                    backgroundColor: `${expense.category.color}20`,
                                    color: expense.category.color,
                                    border: `1px solid ${expense.category.color}40`
                                }}>
                                     {getIconComponent(expense.category.icon)}
                                </div>
                                <div>
                                    <p className={`font-semibold text-gray-800 dark:text-gray-100 ${isMobile ? 'text-sm' : ''}`}>
                                        {isMobile && expense.description.length > 15 
                                            ? `${expense.description.substring(0, 15)}...` 
                                            : expense.description}
                                        {expense.installmentInfo && (
                                            <span className="ml-1 text-xs bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300 px-1.5 py-0.5 rounded">
                                                {expense.installmentInfo}
                                            </span>
                                        )}
                                    </p>
                                    <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                                        {expense.date}
                                        {!isMobile && ` - ${expense.paymentMethod || "Método não especificado"}`}
                                    </p>
                                </div>
                            </div>
                            <div className="text-right">
                                <p className={`font-bold text-gray-800 dark:text-white ${isMobile ? 'text-sm' : ''}`}>
                                    R$ {expense.amount.toFixed(2)}
                                </p>
                                {expense.status && (
                                    <p className={`text-xs ${statusText[expense.status].className} flex items-center justify-end font-semibold`}>
                                        {statusText[expense.status].icon}
                                        {statusText[expense.status].text}
                                    </p>
                                )}
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default TransactionsList; 