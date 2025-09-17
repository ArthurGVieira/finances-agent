import React, { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Calendar as CalendarIcon } from 'lucide-react';
import TimePicker from '@/components/ui/time-picker';

type ReminderModalProps = {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  initialData?: { id?: string; description: string | null; reminder_date: string; minutes_before: number; is_completed?: boolean };
  onSave: (data: { id?: string; description: string | null; reminder_date: string; minutes_before: number; is_completed?: boolean }) => Promise<void>;
};

const ReminderModal: React.FC<ReminderModalProps> = ({ open, onOpenChange, initialData, onSave }) => {
  const [description, setDescription] = useState<string>('');
  const [dateOnly, setDateOnly] = useState<Date | undefined>(undefined);
  const [time, setTime] = useState<string>('09:00');
  const [minutesBefore, setMinutesBefore] = useState<number>(15);
  const [isCompleted, setIsCompleted] = useState<boolean>(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setDescription(initialData?.description || '');
      if (initialData?.reminder_date) {
        const d = new Date(initialData.reminder_date);
        // Use local date (midnight) for DayPicker and keep local time separately
        setDateOnly(new Date(d.getFullYear(), d.getMonth(), d.getDate()));
        const hh = String(d.getHours()).padStart(2, '0');
        const mm = String(d.getMinutes()).padStart(2, '0');
        setTime(`${hh}:${mm}`);
      } else {
        setDateOnly(undefined);
        setTime('09:00');
      }
      setMinutesBefore(initialData?.minutes_before ?? 15);
      setIsCompleted(initialData?.is_completed ?? false);
    }
  }, [open, initialData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dateOnly || !time) return;
    setSaving(true);
    try {
      const [hh, mm] = time.split(':').map(Number);
      const local = new Date(dateOnly.getFullYear(), dateOnly.getMonth(), dateOnly.getDate(), hh, mm, 0);
      const iso = local.toISOString();
      await onSave({ id: initialData?.id, description: description || null, reminder_date: iso, minutes_before: minutesBefore, is_completed: isCompleted });
      onOpenChange(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[720px] max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{initialData?.id ? 'Editar lembrete' : 'Novo lembrete'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label>Descrição</Label>
            <Input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Ex: Pagar conta de luz" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Data</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full justify-start text-left font-normal">
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {dateOnly ? dateOnly.toLocaleDateString('pt-BR') : 'Selecionar data'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={dateOnly}
                    onSelect={(date) => setDateOnly(date)}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
            <div className="space-y-2">
              <Label>Hora</Label>
              <TimePicker value={time} onChange={setTime} minuteStep={5} />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Minutos antes</Label>
            <Input type="number" min={1} value={minutesBefore} onChange={(e) => setMinutesBefore(Number(e.target.value))} required />
          </div>
          <div className="flex justify-end gap-2 pt-3">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={saving}>Cancelar</Button>
            <Button type="submit" disabled={saving}>{saving ? 'Salvando...' : 'Salvar'}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default ReminderModal;


