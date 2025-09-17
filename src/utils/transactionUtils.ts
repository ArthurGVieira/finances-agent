import { TransactionOccurrence } from "@/types/transactions";

export const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    }).format(amount);
};

// Formata uma string de data no formato ISO ("YYYY-MM-DD" ou "YYYY-MM-DDTHH:mm:ssZ")
// preservando a parte de dia/mês/ano, sem deslocar por fuso horário
export function formatDateFromISODate(dateString: string | null | undefined, locale: string = 'pt-BR'): string {
    if (!dateString) return '';
    const ymd = dateString.slice(0, 10); // pega somente YYYY-MM-DD
    const [y, m, d] = ymd.split('-').map(Number);
    if (!y || !m || !d) return '';
    const localDate = new Date(y, m - 1, d);
    return localDate.toLocaleDateString(locale);
}

// Extrai o dia (1-31) de uma string ISO preservando o valor original sem deslocamento
export function getDayFromISODate(dateString: string | null | undefined): number {
    if (!dateString) return NaN;
    const ymd = dateString.slice(0, 10);
    const parts = ymd.split('-');
    if (parts.length !== 3) return NaN;
    const day = Number(parts[2]);
    return day;
}

// Retorna 'YYYY-MM-DD' a partir de um Date local (sem impacto do fuso)
export function formatLocalDateYYYYMMDD(date: Date): string {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

// Retorna 'YYYY-MM-DD' a partir de ano, mês(1-12) e dia
export function formatYYYYMMDD(year: number, month1Based: number, day: number): string {
    const y = year;
    const m = String(month1Based).padStart(2, '0');
    const d = String(day).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

export const calculateTotalFixedTransactions = (occurrences: TransactionOccurrence[]): number => {
    return occurrences
        .filter(o => (o.flow !== 'in') && o.recurrence_type === 'fixed')
        .reduce((sum, o) => sum + Number(o.installment_value), 0);
};

export const calculateFixedTransactionsPercentage = (occurrences: TransactionOccurrence[]): number => {
    const onlyOut = occurrences.filter(o => o.flow !== 'in');
    const totalSpent = onlyOut.reduce((sum, o) => sum + Number(o.installment_value), 0);
    const fixedTotal = calculateTotalFixedTransactions(onlyOut);
    return (fixedTotal / totalSpent) * 100 || 0;
};

export const calculateDailyAverage = (occurrences: TransactionOccurrence[]): number => {
    const onlyOut = occurrences.filter(o => o.flow !== 'in');
    const totalSpent = onlyOut.reduce((sum, o) => sum + Number(o.installment_value), 0);
    const uniqueDates = new Set(onlyOut.map(o => o.due_date.split('T')[0]));
    return uniqueDates.size > 0 ? totalSpent / uniqueDates.size : 0;
};

export const getTransactionStatus = (amount: number, dailyAverage: number): 'average' | 'above' | 'below' | 'slightly-above' => {
    if (!dailyAverage) return 'average';
    const ratio = amount / dailyAverage;
    if (ratio > 1.5) return 'above';
    if (ratio > 1.1) return 'slightly-above';
    if (ratio < 0.9) return 'below';
    return 'average';
};

// Fallback para quando não há categoria vinculada
export const defaultCategory = { label: 'Outros', color: '#64748b', icon: 'circle' } as const;

export const paymentMethodLabels = {
    credit: 'Crédito',
    debit: 'Débito',
    pix: 'PIX',
    cash: 'Dinheiro',
    other: 'Outro'
} as const;

export const convertToTransactionListItem = (o: TransactionOccurrence, dailyAverage: number) => {
  let description = o.description || '';

  let installmentInfo = undefined as string | undefined;
  if (o.recurrence_type === 'installments' && o.total_installments) {
    installmentInfo = `${o.occurrence_number}/${o.total_installments}`;
  }

  const categoryName = o.category_name || 'Outros';
  const categoryIcon = o.category_icon || defaultCategory.icon;
  const categoryColor = o.category_color || defaultCategory.color;
  const createdDate = o.created_at ? new Date(o.created_at) : new Date();
  const formattedDateTime = `${createdDate.toLocaleDateString('pt-BR')} ${createdDate.toLocaleTimeString('pt-BR', {hour: '2-digit', minute: '2-digit'})}`;

  const isIncome = o.flow === 'in';
  const paymentMethod = o.payment_method ? paymentMethodLabels[o.payment_method as keyof typeof paymentMethodLabels] || o.payment_method : null;

  return {
    id: `${o.template_id}-${o.occurrence_number}`,
    description: description,
    amount: Number(o.installment_value),
    categoryId: o.category_id || null,
    category: {
      name: categoryName,
      color: categoryColor,
      icon: categoryIcon
    },
    date: formattedDateTime,
    paymentMethod: paymentMethod || 'Não especificado',
    paymentMethodCode: o.payment_method || null,
    status: isIncome ? undefined : getTransactionStatus(Number(o.installment_value), dailyAverage),
    installmentInfo: installmentInfo,
    createdAt: o.created_at,
    flow: o.flow || 'out',
  };
};

export const calculateCategoryDistribution = (occurrences: TransactionOccurrence[]) => {
  const onlyOut = occurrences.filter(o => o.flow !== 'in');
  const aggregates = onlyOut.reduce((acc, o) => {
    const name = o.category_name || 'Outros';
    const color = o.category_color || defaultCategory.color;
    if (!acc[name]) {
      acc[name] = { value: 0, color };
    }
    acc[name].value += Number(o.installment_value);
    // mantém a primeira cor vista para a categoria
    return acc;
  }, {} as Record<string, { value: number; color: string }>);

  return Object.entries(aggregates).map(([name, { value, color }]) => ({
    name,
    value,
    color,
  }));
};


