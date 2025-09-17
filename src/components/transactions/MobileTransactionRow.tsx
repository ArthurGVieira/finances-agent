import React from 'react';
import { Activity, DollarSign, HelpCircle, Trash2, Pencil, MoreVertical } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface TransactionRowProps {
  transaction: {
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
    templateId: string;
    occurrenceNumber: number;
    flow: 'in' | 'out';
  };
  getIconComponent: (iconName: string) => React.ReactNode;
  getPaymentMethodBadge: (method: string | null) => React.ReactNode;
  handleDeleteClick: (transaction: any) => void;
  handleEditClick: (transaction: any) => void;
}

const statusText = {
  'average': { text: 'Na média', className: 'text-success', icon: <Activity className="h-3 w-3 mr-1" /> },
  'above': { text: 'Acima da média', className: 'text-danger', icon: <DollarSign className="h-3 w-3 mr-1" /> },
  'below': { text: 'Abaixo da média', className: 'text-success', icon: <DollarSign className="h-3 w-3 mr-1" /> },
  'slightly-above': { text: 'Pouco acima', className: 'text-warning', icon: <Activity className="h-3 w-3 mr-1" /> },
};

const MobileTransactionRow = ({ transaction, getIconComponent, getPaymentMethodBadge, handleDeleteClick, handleEditClick }: TransactionRowProps) => {
  const isIncome = transaction.flow === 'in';
  return (
    <div className="p-3 bg-white dark:bg-gray-800 rounded-lg mb-3 shadow-sm border border-gray-100 dark:border-gray-700">
      <div className="flex justify-between items-start mb-2">
        <div className="flex items-start gap-2">
          <div className="p-2 mt-0.5 rounded" style={{ backgroundColor: `${transaction.category.color}20`, color: transaction.category.color }}>
            {getIconComponent(transaction.category.icon)}
          </div>
          <div>
            <h3 className="font-medium text-gray-900 dark:text-gray-100">
              {transaction.description}
              {transaction.installmentInfo && (
                <span className="ml-2 text-xs bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300 px-1.5 py-0.5 rounded">
                  {transaction.installmentInfo}
                </span>
              )}
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
              {transaction.date}
            </p>
          </div>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700" aria-label="Ações">
              <MoreVertical className="h-4 w-4 text-gray-500" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-44">
            <DropdownMenuItem className="cursor-pointer" onClick={() => handleEditClick(transaction)}>
              <Pencil className="mr-2 h-4 w-4" />
              Editar
            </DropdownMenuItem>
            <DropdownMenuItem className="text-red-600 focus:text-red-600 cursor-pointer" onClick={() => handleDeleteClick(transaction)}>
              <Trash2 className="mr-2 h-4 w-4" />
              Excluir
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      
      <div className="flex items-center justify-between mt-3 pt-2 border-t border-gray-100 dark:border-gray-700">
        <div>
          {getPaymentMethodBadge(transaction.paymentMethod)}
        </div>
        <div className="flex flex-col items-end">
          <span className={`font-bold ${isIncome ? 'text-green-600' : 'text-red-600'}`}>
            {isIncome ? '+' : '-'} R$ {transaction.amount.toFixed(2)}
          </span>
          {!isIncome && transaction.status && (
            <div className={`flex items-center text-xs ${statusText[transaction.status].className}`}>
              {statusText[transaction.status].icon}
              {statusText[transaction.status].text}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MobileTransactionRow; 