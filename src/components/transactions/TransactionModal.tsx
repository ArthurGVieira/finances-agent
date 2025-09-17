import React, { useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useCategories } from '@/context/CategoryContext';
import { HelpCircle, Calendar as CalendarIcon } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { formatCurrency } from '@/utils/transactionUtils';

export type TransactionFormValues = {
  id?: string;
  description: string;
  amount: number;
  flow: 'in' | 'out';
  recurrence_type: 'single' | 'fixed' | 'installments';
  category_id?: string | null;
  payment_method: string;
  payment_date: string; // YYYY-MM-DD
  total_installments: number;
};

type Props = {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  initialValues?: Partial<TransactionFormValues>;
  onSubmit: (values: TransactionFormValues) => Promise<void>;
};

export const TransactionModal: React.FC<Props> = ({ open, onOpenChange, initialValues, onSubmit }) => {
  const { categories, loading } = useCategories();
  const [values, setValues] = React.useState<TransactionFormValues>({
    id: initialValues?.id,
    description: initialValues?.description || '',
    amount: initialValues?.amount ?? 0,
    flow: (initialValues?.flow as 'in' | 'out') || 'out',
    recurrence_type: (initialValues?.recurrence_type as 'single' | 'fixed' | 'installments') || 'single',
    category_id: initialValues?.category_id ?? null,
    payment_method: initialValues?.payment_method || 'pix',
    payment_date: initialValues?.payment_date || new Date().toISOString().slice(0,10),
    total_installments: initialValues?.total_installments ?? 1,
  });
  const [displayAmount, setDisplayAmount] = React.useState<string>(formatCurrency(initialValues?.amount ?? 0));
  const [paymentDate, setPaymentDate] = React.useState<Date>(new Date((initialValues?.payment_date || new Date().toISOString().slice(0,10)) + 'T00:00:00'));

  useEffect(() => {
    if (open) {
      setValues(v => ({
        id: initialValues?.id,
        description: initialValues?.description || '',
        amount: initialValues?.amount ?? 0,
        flow: (initialValues?.flow as 'in' | 'out') || 'out',
        recurrence_type: (initialValues?.recurrence_type as 'single' | 'fixed' | 'installments') || 'single',
        category_id: initialValues?.category_id ?? null,
        payment_method: initialValues?.payment_method || 'pix',
        payment_date: initialValues?.payment_date || new Date().toISOString().slice(0,10),
        total_installments: initialValues?.total_installments ?? 1,
      }));
      setDisplayAmount(formatCurrency(initialValues?.amount ?? 0));
      setPaymentDate(new Date(((initialValues?.payment_date || new Date().toISOString().slice(0,10)) as string) + 'T00:00:00'));
    }
  }, [open, initialValues]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit(values);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[520px]">
        <DialogHeader>
          <DialogTitle>{values.id ? 'Editar transação' : 'Nova transação'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-2">
            <Label>Descrição</Label>
            <Input value={values.description} onChange={e => setValues({ ...values, description: e.target.value })} required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Valor</Label>
              <Input
                type="text"
                inputMode="numeric"
                value={displayAmount}
                onChange={(e) => {
                  const digitsOnly = e.target.value.replace(/\D/g, '');
                  if (!digitsOnly) {
                    setValues({ ...values, amount: 0 });
                    setDisplayAmount('');
                    return;
                  }
                  const cents = Number(digitsOnly);
                  const numeric = cents / 100;
                  setValues({ ...values, amount: numeric });
                  setDisplayAmount(formatCurrency(numeric));
                }}
                onBlur={() => setDisplayAmount(formatCurrency(values.amount))}
                placeholder={formatCurrency(0)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Fluxo</Label>
              <Select value={values.flow} onValueChange={(v: 'in' | 'out') => setValues({ ...values, flow: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="in">Entrada</SelectItem>
                  <SelectItem value="out">Saída</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Recorrência</Label>
              <Select value={values.recurrence_type} onValueChange={(v: 'single' | 'fixed' | 'installments') => setValues({ ...values, recurrence_type: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="single">Única</SelectItem>
                  <SelectItem value="fixed">Fixa</SelectItem>
                  <SelectItem value="installments">Parcelada</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Total de parcelas</Label>
              <Input type="number" min="1" value={values.total_installments} onChange={e => setValues({ ...values, total_installments: Number(e.target.value) })} disabled={values.recurrence_type !== 'installments'} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Categoria</Label>
              <Select value={(values.category_id ?? 'none') as string} onValueChange={(v) => setValues({ ...values, category_id: v === 'none' ? null : v })}>
                <SelectTrigger>
                  <SelectValue placeholder={loading ? 'Carregando...' : 'Selecione uma categoria'} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Sem categoria</SelectItem>
                  {categories.map(cat => (
                    <SelectItem key={cat.id} value={cat.id}>
                      {cat.icon ? <span className="inline-flex items-center gap-2"><span className="inline-flex items-center justify-center w-4 h-4"><HelpCircle className="w-4 h-4" /></span>{cat.name}</span> : cat.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Método de pagamento</Label>
              <Select
                value={(values.payment_method || 'other') as string}
                onValueChange={(v: 'credit' | 'debit' | 'pix' | 'cash' | 'other') => setValues({ ...values, payment_method: v })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o método" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="credit">Crédito</SelectItem>
                  <SelectItem value="debit">Débito</SelectItem>
                  <SelectItem value="pix">PIX</SelectItem>
                  <SelectItem value="cash">Dinheiro</SelectItem>
                  <SelectItem value="other">Outro</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label>Data de pagamento</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="w-full justify-start text-left font-normal">
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {paymentDate ? paymentDate.toLocaleDateString('pt-BR') : 'Selecionar data'}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={paymentDate}
                  onSelect={(date) => {
                    if (!date) return;
                    setPaymentDate(date);
                    const yyyy = date.getFullYear();
                    const mm = String(date.getMonth() + 1).padStart(2, '0');
                    const dd = String(date.getDate()).padStart(2, '0');
                    setValues({ ...values, payment_date: `${yyyy}-${mm}-${dd}` });
                  }}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
            <Button type="submit">{values.id ? 'Salvar alterações' : 'Criar transação'}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default TransactionModal;
