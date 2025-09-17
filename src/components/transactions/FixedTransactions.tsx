import React, { useEffect, useState } from 'react';
import { Calendar, Wifi, CreditCard, MoreVertical, Trash2, Pencil } from 'lucide-react';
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

type FixedTransaction = {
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
    templateId: string;
    flow: 'in' | 'out';
    paymentMethod?: string | null;
};

const FixedTransactions = () => {
    const { transactions: allExpenses, loading, error, refreshTransactions } = useTransactions();
    const { categories } = useCategories();
    const [items, setItems] = useState<FixedTransaction[]>([]);
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [expenseToDelete, setExpenseToDelete] = useState<FixedTransaction | null>(null);
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState<FixedTransaction | null>(null);
    const { toast } = useToast();

    useEffect(() => {
        if (allExpenses.length > 0) {
            const fixedOccurrences = allExpenses.filter(expense => expense.recurrence_type === 'fixed');
            const fixedItems = fixedOccurrences.map(expense => ({
                id: `${expense.template_id}-${expense.occurrence_number}`,
                description: expense.description || 'Transação fixa',
                amount: Number(expense.installment_value),
                dueDay: getDayFromISODate(expense.due_date),
                categoryId: (expense as any).category_id || null,
                category: {
                    name: (expense as any).category_name || 'Outros',
                    color: (expense as any).category_color || '#64748b',
                    icon: (expense as any).category_icon || 'circle'
                },
                templateId: expense.template_id,
                flow: expense.flow || 'out',
                paymentMethod: (expense as any).payment_method || null,
            }));
            setItems(fixedItems);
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

    const handleDeleteClick = (expense: FixedTransaction) => {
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
            toast({
                title: "Transação fixa excluída",
                description: `A transação "${expenseToDelete.description}" foi excluída com sucesso.`,
            });
        } catch (err) {
            console.error("Failed to delete transaction:", err);
            toast({ title: "Erro ao excluir", description: "Não foi possível excluir a transação. Tente novamente.", variant: "destructive" });
        } finally {
            setDeleteModalOpen(false);
            setExpenseToDelete(null);
        }
    };

    const openEdit = (item: FixedTransaction) => {
        setEditing(item);
        setModalOpen(true);
    };

    const handleSubmit = async (values: TransactionFormValues) => {
        try {
            if (!values.id) return;
            await updateTransaction(values.id, {
                description: values.description,
                amount: values.amount,
                flow: values.flow,
                recurrence_type: 'fixed',
                category_id: values.category_id ?? null,
                payment_method: values.payment_method,
                payment_date: values.payment_date,
                total_installments: 1,
            } as any);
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
                        <Calendar className="h-5 w-5" strokeWidth={1.5} />
                    </div>
                    <h2 className="font-semibold text-xl">Transações Fixas</h2>
                </div>
                <div className="text-center py-10">
                    <p className="text-gray-500">Carregando transações...</p>
                </div>
            </div>
        );
    }

    return (
        <div className='mt-4'>
            {sortedItems.length === 0 ? (
                <div className="text-center py-6">
                    <p className="text-gray-500 dark:text-gray-400">Nenhuma transação fixa cadastrada</p>
                </div>
            ) : (
                <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                        {sortedItems.map((item) => (
                            <div
                                key={item.id}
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
                                                onClick={() => openEdit(item)}
                                            >
                                                <Pencil className="mr-2 h-4 w-4" />
                                                Editar
                                            </DropdownMenuItem>
                                            <DropdownMenuItem 
                                                className="text-red-600 focus:text-red-600 cursor-pointer" 
                                                onClick={() => handleDeleteClick(item)}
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
                                        style={{ backgroundColor: `${item.category.color}20` }}
                                    >
                                        <span style={{ color: item.category.color }}>
                                            {getIconComponent(item.category.icon)}
                                        </span>
                                    </div>
                                    <div>
                                        <h3 className="font-medium text-sm text-gray-800 dark:text-gray-100">
                                            {item.description}
                                        </h3>
                                        <p className="text-xs text-gray-500 dark:text-gray-400">
                                            Todo dia {item.dueDay}/{currentMonth}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className={`font-semibold ${item.flow === 'in' ? 'text-green-600' : 'text-red-600'}`}>
                                        {item.flow === 'in' ? '+' : '-'} {formatCurrency(item.amount)}
                                    </span>
                                    <span
                                        className="text-xs px-2 py-1 rounded-full text-xs"
                                        style={{
                                            backgroundColor: `${item.category.color}15`,
                                            color: item.category.color
                                        }}
                                    >
                                        {item.category.name}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700 flex justify-between items-center">
                        <div>
                            <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Balanço de Transações Fixas</p>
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
                            Tem certeza que deseja excluir a transação fixa "{expenseToDelete?.description}"? 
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
                    recurrence_type: 'fixed',
                    category_id: editing.categoryId || null,
                    payment_method: editing.paymentMethod || 'pix',
                    payment_date: formatYYYYMMDD(new Date().getFullYear(), new Date().getMonth() + 1, editing.dueDay),
                    total_installments: 1,
                } : undefined}
                onSubmit={handleSubmit}
            />
        </div>
    );
};

export default FixedTransactions;


