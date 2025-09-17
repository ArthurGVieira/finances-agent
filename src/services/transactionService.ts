import { supabase } from "@/integrations/supabase/client";
import { TransactionOccurrence, TransactionRow, TransactionRecurrence, PaymentMethod } from "@/types/transactions";
import { TablesInsert, TablesUpdate } from "@/integrations/supabase/types";
import { getCache, setCache, generateMonthCacheKey, clearCache as clearCacheFromService, clearAllCache } from "./cacheService";

// Cache duration - 5 minutos
const CACHE_DURATION = 5 * 60 * 1000;

function generateOccurrencesForMonth(transactions: TransactionRow[], year: number, month: number): TransactionOccurrence[] {
  const occurrences: TransactionOccurrence[] = [];
  const normalizePaymentMethod = (input: unknown): PaymentMethod | null => {
    if (!input) return null;
    const value = String(input).toLowerCase();
    if (['credit', 'credito', 'crédito', 'cartao', 'cartão'].includes(value)) return 'credit';
    if (['debit', 'debito', 'débito'].includes(value)) return 'debit';
    if (['pix'].includes(value)) return 'pix';
    if (['cash', 'dinheiro'].includes(value)) return 'cash';
    if (['other', 'outro', 'outros'].includes(value)) return 'other';
    return 'other';
  };

  const monthStart = new Date(Date.UTC(year, month, 1));
  const monthEnd = new Date(Date.UTC(year, month + 1, 0, 23, 59, 59));

  for (const tx of transactions as Array<TransactionRow & { categories?: { id: string; name: string; icon: string | null; color: string | null } }>) {
    if (tx.is_deleted) continue;

    const start = new Date(tx.payment_date + 'T00:00:00Z');
    const categoryId = (tx as unknown as { category_id?: string | null }).category_id ?? null;
    const categoryName = tx.categories?.name ?? null;
    const categoryIcon = tx.categories?.icon ?? null;
    const categoryColor = tx.categories?.color ?? null;

    const pushOccurrence = (due: Date, occurrenceNumber: number, perInstallment: number) => {
      if (due >= monthStart && due <= monthEnd) {
        occurrences.push({
          template_id: tx.id,
          description: tx.description,
          occurrence_number: occurrenceNumber,
          due_date: due.toISOString(),
          installment_value: perInstallment,
          total_value: Number(tx.amount),
          payment_method: normalizePaymentMethod(tx.payment_method as unknown as string),
          category_id: categoryId,
          category_name: categoryName,
          category_icon: categoryIcon,
          category_color: categoryColor,
          recurrence_type: tx.recurrence_type,
          total_installments: tx.recurrence_type === 'installments' ? Math.max(1, Number(tx.total_installments || 1)) : 1,
          created_at: tx.created_at,
          flow: tx.flow,
        });
      }
    };

    if (tx.recurrence_type === 'single') {
      pushOccurrence(start, 1, Number(tx.amount));
      continue;
    }

    if (tx.recurrence_type === 'fixed') {
      const dueDate = new Date(Date.UTC(year, month, new Date(tx.payment_date).getUTCDate()));
      if (dueDate >= new Date(Date.UTC(new Date(tx.payment_date).getUTCFullYear(), new Date(tx.payment_date).getUTCMonth(), new Date(tx.payment_date).getUTCDate()))) {
        pushOccurrence(dueDate, 1, Number(tx.amount));
      }
      continue;
    }

    const totalInstallments = Math.max(1, Number(tx.total_installments || 1));
    const startDate = new Date(tx.payment_date + 'T00:00:00Z');
    for (let i = 0; i < totalInstallments; i++) {
      const due = new Date(Date.UTC(startDate.getUTCFullYear(), startDate.getUTCMonth() + i, startDate.getUTCDate()));
      pushOccurrence(due, i + 1, Number(tx.amount) / totalInstallments);
    }
  }

  return occurrences;
}

export async function fetchTransactionOccurrences(): Promise<TransactionOccurrence[]> {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();

  return fetchTransactionOccurrencesForMonth(year, month);
}

export async function createTransaction(input: Omit<TransactionRow, 'id' | 'created_at' | 'updated_at' | 'is_deleted' | 'user_id'>): Promise<TransactionRow> {
  const { data: auth } = await supabase.auth.getUser();
  const user = auth.user;
  if (!user) throw new Error('Usuário não autenticado');

  const payload: TablesInsert<'transactions'> = {
    ...input,
    user_id: user.id,
    is_deleted: false,
  } as TablesInsert<'transactions'>;

  const { data, error } = await supabase
    .from('transactions')
    .insert(payload)
    .select('*, categories:category_id(id, name, icon, color)')
    .single();

  if (error) {
    console.error('Erro ao criar transação:', error);
    throw error;
  }

  clearAllCache();
  return data as TransactionRow;
}

export async function updateTransaction(id: string, updates: Partial<TransactionRow>): Promise<TransactionRow> {
  const { data, error } = await supabase
    .from('transactions')
    .update(updates as TablesUpdate<'transactions'>)
    .eq('id', id)
    .select('*, categories:category_id(id, name, icon, color)')
    .single();

  if (error) {
    console.error('Erro ao atualizar transação:', error);
    throw error;
  }

  clearAllCache();
  return data as TransactionRow;
}

export function clearCache(key: string): void {
  clearCacheFromService(key);
}

export function clearAllCaches(): void {
  clearAllCache();
} 

export async function fetchTransactionOccurrencesForMonth(year: number, month: number): Promise<TransactionOccurrence[]> {
  const cacheKey = generateMonthCacheKey('transaction_occurrences', year, month);
  const cachedData = getCache<TransactionOccurrence[]>(cacheKey);
  if (cachedData) {
    console.log('Using cached transaction occurrences for', year, month);
    return cachedData;
  }

  const monthEnd = new Date(year, month + 1, 0).toISOString().split('T')[0];

  const { data, error } = await supabase
    .from('transactions')
    .select('*, categories:category_id(id, name, icon, color)')
    .or(`recurrence_type.eq.single,and(recurrence_type.eq.fixed,payment_date.lte.${monthEnd}),and(recurrence_type.eq.installments,payment_date.lte.${monthEnd})`)
    .eq('is_deleted', false) as { data: TransactionRow[] | null, error: unknown };

  if (error) {
    console.error('Error fetching transactions:', error);
    throw error;
  }

  const transactions = data || [];
  const result = generateOccurrencesForMonth(transactions, year, month);

  setCache(cacheKey, result, CACHE_DURATION);
  return result;
}