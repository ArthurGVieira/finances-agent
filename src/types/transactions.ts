export type PaymentMethod = 'credit' | 'debit' | 'pix' | 'cash' | 'other';

// Categoria agora é uma entidade separada. Mantemos um fallback textual apenas para compatibilidade.
export type TransactionCategory = 'outros' | string;

export type TransactionRecurrence = 'single' | 'fixed' | 'installments';

export interface TransactionRow {
  id: string;
  user_id: string;
  description: string;
  amount: number;
  flow: 'in' | 'out';
  recurrence_type: TransactionRecurrence;
  category_id: string | null;
  payment_method: PaymentMethod | string;
  payment_date: string;
  total_installments: number;
  is_deleted: boolean;
  created_at: string;
  updated_at: string;
}

export interface TransactionOccurrence {
  template_id: string;
  description?: string;
  occurrence_number: number;
  due_date: string;
  installment_value: number;
  total_value: number;
  payment_method: PaymentMethod | null;
  category_id: string | null;
  category_name?: string | null;
  category_icon?: string | null;
  category_color?: string | null;
  recurrence_type: TransactionRecurrence;
  total_installments?: number | null;
  created_at?: string;
  flow?: 'in' | 'out';
}