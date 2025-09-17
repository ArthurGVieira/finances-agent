import React, { useState, useEffect } from 'react';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  ClipboardList,
  Loader2,
  CreditCard,
  Banknote,
  Bitcoin,
  Trash2,
  Pencil,
  Plus,
  HelpCircle,
} from 'lucide-react';
import { getLucideIconByName } from '@/components/icons/IconRegistry';
import { supabase } from '@/integrations/supabase/client';
import { convertToTransactionListItem, formatDateFromISODate, formatLocalDateYYYYMMDD } from '@/utils/transactionUtils';
import { useTransactions } from '@/context/TransactionContext';
import CollapsibleSection from './CollapsibleSection';
import { Badge } from '@/components/ui/badge';
import { useIsMobile } from '@/hooks/use-mobile';
import MobileTransactionRow from './MobileTransactionRow';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { Button } from '@/components/ui/button';
import TransactionModal, { TransactionFormValues } from './TransactionModal';
import { useCategories } from '@/context/CategoryContext';
import { createTransaction, updateTransaction } from '@/services/transactionService';

type TransactionItem = {
  id: string;
  description: string;
  amount: number;
  categoryId?: string | null;
  category: {
    name: string;
    color: string;
    icon: string;
  };
  date: string;
  paymentDate: string;
  paymentDateISO?: string;
  paymentMethod: string;
  paymentMethodCode?: string | null;
  status?: 'average' | 'above' | 'below' | 'slightly-above';
  installmentInfo?: string;
  templateId: string;
  occurrenceNumber: number;
  createdAt?: string;
  flow: 'in' | 'out';
  recurrenceType: 'single' | 'fixed' | 'installments';
};

const getIconComponent = (iconName: string) => {
  const Icon = getLucideIconByName(iconName);
  return <Icon className="h-5 w-5" strokeWidth={1.5} />;
};

  const getPaymentMethodBadge = (method: string | null) => {
  if (!method) {
    return <Badge variant="outline" className="bg-gray-100 text-gray-700 border-gray-200 hover:bg-gray-200">
      <HelpCircle className="h-3 w-3 mr-1" /> Não especificado
    </Badge>;
  }

  const m = (method || '').toLowerCase();
  const normalized = ['credit','crédito','credito'].includes(m)
    ? 'credit'
    : ['debit','débito','debito'].includes(m)
    ? 'debit'
    : ['pix'].includes(m)
    ? 'pix'
    : ['cash','dinheiro'].includes(m)
    ? 'cash'
    : ['other','outro','outros'].includes(m)
    ? 'other'
    : 'other';

  switch(normalized) {
    case 'credit':
      return <Badge variant="secondary" className="bg-purple-100 text-purple-700 border-purple-200 hover:bg-purple-200">
        <CreditCard className="h-3 w-3 mr-1" /> Crédito
      </Badge>;
    case 'debit':
      return <Badge variant="secondary" className="bg-blue-100 text-blue-700 border-blue-200 hover:bg-blue-200">
        <CreditCard className="h-3 w-3 mr-1" /> Débito
      </Badge>;
    case 'pix':
      return <Badge variant="secondary" className="bg-green-100 text-green-700 border-green-200 hover:bg-green-200">
        <Bitcoin className="h-3 w-3 mr-1" /> PIX
      </Badge>;
    case 'cash':
      return <Badge variant="secondary" className="bg-amber-100 text-amber-700 border-amber-200 hover:bg-amber-200">
        <Banknote className="h-3 w-3 mr-1" /> Dinheiro
      </Badge>;
    case 'other':
      return <Badge variant="outline">Outro</Badge>;
    default:
      return <Badge variant="outline">Outro</Badge>;
  }
};

const TransactionsTable = () => {
  const { transactions: allTransactions, loading, error, dailyAverage, refreshTransactions } = useTransactions();
  const { categories } = useCategories();
  const [expenses, setExpenses] = useState<TransactionItem[]>([]);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [expenseToDelete, setExpenseToDelete] = useState<TransactionItem | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<TransactionItem | null>(null);
  const { toast } = useToast();
  const isMobile = useIsMobile();

  useEffect(() => {
    if (allTransactions.length > 0) {
      const formattedExpenses = allTransactions.map(expense => ({
        ...convertToTransactionListItem(expense, dailyAverage),
        paymentDate: formatDateFromISODate(expense.due_date, 'pt-BR'),
        paymentDateISO: expense.due_date ? expense.due_date.slice(0,10) : undefined,
        templateId: expense.template_id,
        occurrenceNumber: expense.occurrence_number,
        recurrenceType: expense.recurrence_type
      })) as TransactionItem[];
      
      formattedExpenses.sort((a, b) => {
        const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return dateB - dateA;
      });
      
      setExpenses(formattedExpenses);
    }
  }, [allTransactions, dailyAverage]);

  const handleDeleteClick = (expense: TransactionItem) => {
    setExpenseToDelete(expense);
    setDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!expenseToDelete) return;
    
    try {
      const { error } = await supabase
        .from('transactions')
        .update({ is_deleted: true })
        .eq('id', expenseToDelete.templateId);
      if (error) throw error;
      
      setExpenses(expenses.filter(exp => 
        !(exp.templateId === expenseToDelete.templateId && 
          exp.occurrenceNumber === expenseToDelete.occurrenceNumber)
      ));
      
    await refreshTransactions();
      
      toast({
        title: "Transação excluída",
        description: `A transação "${expenseToDelete.description}" foi excluída com sucesso.`,
      });
    } catch (err: any) {
      console.error("Failed to delete transaction:", err);
      const errorMessage = err.message ? err.message : "Não foi possível excluir a transação. Tente novamente.";
      toast({
        title: "Erro ao excluir",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setDeleteModalOpen(false);
      setExpenseToDelete(null);
    }
  };

  const openCreate = () => { setEditing(null); setModalOpen(true); };
  const openEdit = (item: TransactionItem) => { setEditing(item); setModalOpen(true); };

  const handleSubmit = async (values: TransactionFormValues) => {
    try {
      if (values.id) {
        await updateTransaction(values.id, {
          description: values.description,
          amount: values.amount,
          flow: values.flow,
          recurrence_type: values.recurrence_type,
          category_id: values.category_id || null,
          payment_method: values.payment_method,
          payment_date: values.payment_date,
          total_installments: values.total_installments,
        } as any);
        toast({ title: 'Transação atualizada' });
      } else {
        await createTransaction({
          description: values.description,
          amount: values.amount,
          flow: values.flow,
          recurrence_type: values.recurrence_type,
          category_id: values.category_id || null,
          payment_method: values.payment_method,
          payment_date: values.payment_date,
          total_installments: values.total_installments,
        } as any);
        toast({ title: 'Transação criada' });
      }
      setModalOpen(false);
      setEditing(null);
      await refreshTransactions();
    } catch (err) {
      console.error(err);
      toast({ title: 'Erro ao salvar', variant: 'destructive' });
    }
  };

  const tableContent = () => {
    if (loading) {
      return (
        <div className="flex justify-center items-center h-60">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      );
    }

    if (expenses.length === 0) {
      return (
        <div className="text-center py-10">
          <p className="text-gray-500">Nenhuma transação encontrada para este período.</p>
        </div>
      );
    }

    if (isMobile) {
      return (
        <div className="space-y-2 pt-2">
          {expenses.map((expense) => (
            <MobileTransactionRow
              key={expense.id}
              transaction={expense}
              getIconComponent={getIconComponent}
              getPaymentMethodBadge={getPaymentMethodBadge}
              handleDeleteClick={handleDeleteClick}
              handleEditClick={openEdit}
            />
          ))}
        </div>
      );
    }

    return (
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Descrição</TableHead>
              <TableHead>Categoria</TableHead>
              <TableHead>Data</TableHead>
              <TableHead>Método</TableHead>
              <TableHead className="text-right">Valor</TableHead>
              <TableHead className="text-center">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {expenses.map((expense) => (
              <TableRow key={expense.id}>
                <TableCell className="font-medium">
                  {expense.description}
                  {expense.installmentInfo && (
                    <span className="ml-2 text-xs bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300 px-1.5 py-0.5 rounded">
                      {expense.installmentInfo}
                    </span>
                  )}
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <div className="p-1 rounded" style={{ backgroundColor: `${expense.category.color}20`, color: expense.category.color }}>
                      {getIconComponent(expense.category.icon)}
                    </div>
                    <span>{expense.category.name}</span>
                  </div>
                </TableCell>
                <TableCell>{expense.paymentDate}</TableCell>
                <TableCell>
                  {getPaymentMethodBadge(expense.paymentMethod)}
                </TableCell>
                <TableCell className={`text-right font-semibold ${expense.flow === 'in' ? 'text-green-600' : 'text-red-600'}`}>
                  {expense.flow === 'in' ? '+' : '-'} R$ {expense.amount.toFixed(2)}
                </TableCell>
                <TableCell className="text-center">
                  <div className="flex items-center justify-center gap-2">
                    <button
                      onClick={() => openEdit(expense)}
                      className="p-1.5 rounded-full hover:bg-gray-100 text-gray-500 hover:text-indigo-600 transition-colors"
                      aria-label="Editar transação"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteClick(expense)}
                      className="p-1.5 rounded-full hover:bg-red-100 text-gray-500 hover:text-red-600 transition-colors"
                      aria-label="Excluir transação"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    );
  };

  if (error) {
    return (
      <div className="mb-8 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl p-5 text-center">
        <p className="text-red-500">{error}</p>
      </div>
    );
  }

  return (
    <>
      <div className="flex items-center justify-between mb-3">
        <div className="text-gray-500 text-sm">
          {new Date().toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}
        </div>
        <Button onClick={openCreate} className="gap-2">
          <Plus className="h-4 w-4" /> Nova transação
        </Button>
      </div>

      <CollapsibleSection 
        title="Lista de Transações" 
        icon={<ClipboardList className={`${isMobile ? 'h-4 w-4' : 'h-5 w-5'}`} strokeWidth={1.5} />}
        defaultOpen={true}
      >
        {tableContent()}
      </CollapsibleSection>

      <AlertDialog open={deleteModalOpen} onOpenChange={setDeleteModalOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir a transação "{expenseToDelete?.description}"? 
              Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction 
              onClick={confirmDelete}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <TransactionModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        initialValues={editing ? {
          id: editing.templateId,
          description: editing.description,
          amount: editing.amount,
          flow: editing.flow,
          recurrence_type: (editing.recurrenceType === 'fixed' ? 'fixed' : (editing.installmentInfo ? 'installments' : 'single')) as any,
          category_id: editing.categoryId ?? null,
          payment_method: (editing.paymentMethodCode as any) || 'other',
          payment_date: editing.paymentDateISO || formatLocalDateYYYYMMDD(new Date()),
          total_installments: editing.installmentInfo ? Number(editing.installmentInfo.split('/')[1]) : (editing.recurrenceType === 'fixed' ? 1 : 1),
        } : undefined}
        onSubmit={handleSubmit}
      />
    </>
  );
};

export default TransactionsTable; 