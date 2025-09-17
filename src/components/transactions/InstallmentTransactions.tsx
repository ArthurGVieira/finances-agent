import React, { useEffect, useState } from 'react';
import { CreditCard, MoreVertical, Trash2, Pencil } from 'lucide-react';
import { getLucideIconByName } from '@/components/icons/IconRegistry';
import { supabase } from '@/integrations/supabase/client';
import { formatCurrency, getDayFromISODate, formatYYYYMMDD } from '@/utils/transactionUtils';
import { useTransactions } from '@/context/TransactionContext';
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
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";
import TransactionModal, { TransactionFormValues } from './TransactionModal';
import { useCategories } from '@/context/CategoryContext';
import { updateTransaction } from '@/services/transactionService';
import { TransactionRow } from '@/types/transactions';

type InstallmentItem = {
    id: string;
    description: string;
    amount: number;
    dueDay: number;
    categoryId?: string | null;
    category: {
        name: string;
        color: string;
        icon: string;
    };
    installmentInfo: string;
    templateId: string;
    flow: 'in' | 'out';
};

const InstallmentTransactions = () => {
    const { transactions: allExpenses, loading, error, refreshTransactions } = useTransactions();
    const { categories } = useCategories();
    const [items, setItems] = useState<InstallmentItem[]>([]);
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [expenseToDelete, setExpenseToDelete] = useState<InstallmentItem | null>(null);
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState<InstallmentItem | null>(null);
    const { toast } = useToast();

    useEffect(() => {
        if (allExpenses.length > 0) {
            const installmentOccurrences = allExpenses.filter(expense => expense.recurrence_type === 'installments');
            const installmentItems = installmentOccurrences.map(expense => ({
                id: `${expense.template_id}-${expense.occurrence_number}`,
                description: expense.description || 'Transação parcelada',
                amount: Number(expense.installment_value),
                dueDay: getDayFromISODate(expense.due_date),
                categoryId: expense.category_id || null,
                category: {
                    name: expense.category_name || 'Outros',
                    color: expense.category_color || '#64748b',
                    icon: expense.category_icon || 'circle'
                },
                installmentInfo: expense.total_installments 
                    ? `${expense.occurrence_number}/${expense.total_installments}`
                    : `${expense.occurrence_number}/??`,
                templateId: expense.template_id,
                flow: expense.flow || 'out',
            }));
            setItems(installmentItems);
        }
    }, [allExpenses]);

    const sortedItems = [...items].sort((a, b) => a.dueDay - b.dueDay);
    const currentMonth = new Date().toLocaleString('pt-BR', { month: 'short' });

    const totalOut = items.filter(i => i.flow === 'out').reduce((sum, i) => sum + i.amount, 0);
    const totalIn = items.filter(i => i.flow === 'in').reduce((sum, i) => sum + i.amount, 0);
    const net = totalIn - totalOut;

    const getIconComponent = (iconName: string) => {
        const Icon = getLucideIconByName(iconName);
        return <Icon className="h-4 w-4" strokeWidth={1.5} />;
    };

    const handleDeleteClick = (expense: InstallmentItem) => {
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
            setItems(items.filter(exp => exp.templateId !== expenseToDelete.templateId));
            await refreshTransactions();
            toast({ title: "Transação parcelada excluída", description: `A transação "${expenseToDelete.description}" foi excluída com sucesso.` });
        } catch (err) {
            console.error("Failed to delete transaction:", err);
            toast({ title: "Erro ao excluir", description: "Não foi possível excluir a transação. Tente novamente.", variant: "destructive" });
        } finally {
            setDeleteModalOpen(false);
            setExpenseToDelete(null);
        }
    };

    const openEdit = (item: InstallmentItem) => {
        setEditing(item);
        setModalOpen(true);
    };

    const handleSubmit = async (values: TransactionFormValues) => {
        try {
            if (!values.id) return;
            const updates: Partial<TransactionRow> = {
                description: values.description,
                amount: values.amount,
                flow: values.flow,
                recurrence_type: 'installments',
                category_id: values.category_id ?? null,
                payment_method: values.payment_method,
                payment_date: values.payment_date,
                total_installments: values.total_installments,
            };
            await updateTransaction(values.id, updates);
            toast({ title: 'Transação atualizada' });
            setModalOpen(false);
            setEditing(null);
            await refreshTransactions();
        } catch (err) {
            console.error(err);
            toast({ title: 'Erro ao salvar', variant: 'destructive' });
        }
    };

    if (error) {
        return (
            <div className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl shadow-md hover:shadow-lg transition-all p-5 mb-8 text-center">
                <p className="text-red-500">{error}</p>
            </div>
        );
    }

    if (loading) {
        return (
            <div className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl shadow-md hover:shadow-lg transition-all p-5 mb-8">
                <div className="flex items-center gap-2 mb-4">
                    <div className="p-2 rounded-full bg-indigo-100 dark:bg-indigo-900/30 text-indigo-500">
                        <CreditCard className="h-5 w-5" strokeWidth={1.5} />
                    </div>
                    <h2 className="font-semibold text-xl">Transações Parceladas</h2>
                </div>
                <div className="text-center py-10">
                    <p className="text-gray-500">Carregando transações...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="mt-4">
            {sortedItems.length === 0 ? (
                <div className="text-center py-6">
                    <p className="text-gray-500 dark:text-gray-400">Nenhuma transação parcelada cadastrada</p>
                </div>
            ) : (
                <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                        {sortedItems.map((expense) => (
                            <div
                                key={expense.id}
                                className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3 border border-gray-100 dark:border-gray-700 transition-all hover:bg-white dark:hover:bg-gray-750 relative"
                            >
                                <div className="absolute top-2 right-2">
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <button className="p-1 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700">
                                                <MoreVertical className="h-4 w-4 text-gray-500" />
                                            </button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent className="w-44">
                                            <DropdownMenuItem 
                                                className="cursor-pointer"
                                                onClick={() => openEdit(expense)}
                                            >
                                                <Pencil className="mr-2 h-4 w-4" />
                                                Editar
                                            </DropdownMenuItem>
                                            <DropdownMenuItem 
                                                className="text-red-600 focus:text-red-600 cursor-pointer" 
                                                onClick={() => handleDeleteClick(expense)}
                                            >
                                                <Trash2 className="mr-2 h-4 w-4" />
                                                Excluir
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </div>
                                <div className="flex items-center gap-3 mb-2">
                                    <div
                                        className="w-8 h-8 rounded-full flex items-center justify-center"
                                        style={{ backgroundColor: `${expense.category.color}20` }}
                                    >
                                        <span style={{ color: expense.category.color }}>
                                            {getIconComponent(expense.category.icon)}
                                        </span>
                                    </div>
                                    <div>
                                        <h3 className="font-medium text-sm text-gray-800 dark:text-gray-100">
                                            {expense.description}
                                            <span className="ml-1 text-xs bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300 px-1.5 py-0.5 rounded">
                                                {expense.installmentInfo}
                                            </span>
                                        </h3>
                                        <p className="text-xs text-gray-500 dark:text-gray-400">
                                            Parcela dia {expense.dueDay}/{currentMonth}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className={`font-semibold ${expense.flow === 'in' ? 'text-green-600' : 'text-red-600'}`}>
                                        {expense.flow === 'in' ? '+' : '-'} {formatCurrency(expense.amount)}
                                    </span>
                                    <span
                                        className="text-xs px-2 py-1 rounded-full text-xs"
                                        style={{
                                            backgroundColor: `${expense.category.color}15`,
                                            color: expense.category.color
                                        }}
                                    >
                                        {expense.category.name}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700 flex justify-between items-center">
                        <div>
                            <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Balanço de Transações Parceladas</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                Entrada: {formatCurrency(totalIn)} | Saída: {formatCurrency(totalOut)}
                            </p>
                        </div>
                        <div className="text-right">
                            <p className={`text-2xl font-semibold ${net >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                {formatCurrency(net)}
                            </p>
                        </div>
                    </div>
                </>
            )}

            <AlertDialog open={deleteModalOpen} onOpenChange={setDeleteModalOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
                        <AlertDialogDescription>
                            Tem certeza que deseja excluir a transação parcelada "{expenseToDelete?.description}"? 
                            Esta ação excluirá todas as parcelas relacionadas.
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
                    recurrence_type: 'installments',
                    category_id: editing.categoryId || null,
                    payment_method: 'pix',
                    payment_date: formatYYYYMMDD(new Date().getFullYear(), new Date().getMonth() + 1, editing.dueDay),
                    total_installments: editing.installmentInfo ? Number(editing.installmentInfo.split('/')[1]) : 2,
                } : undefined}
                onSubmit={handleSubmit}
            />
        </div>
    );
};

export default InstallmentTransactions;


