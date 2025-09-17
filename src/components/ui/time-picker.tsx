import React, { useEffect, useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Clock } from 'lucide-react';

type TimePickerProps = {
  value: string; // HH:mm
  onChange: (value: string) => void;
  minuteStep?: number; // default 5
  className?: string;
};

export function TimePicker({ value, onChange, minuteStep = 5, className }: TimePickerProps) {
  const [open, setOpen] = useState(false);
  const [hour, setHour] = useState<string>('09');
  const [minute, setMinute] = useState<string>('00');

  useEffect(() => {
    if (!value) return;
    const [h, m] = value.split(':');
    if (h != null && m != null) {
      setHour(h.padStart(2, '0'));
      setMinute(m.padStart(2, '0'));
    }
  }, [value]);

  const hours = useMemo(() => Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0')), []);
  const minutes = useMemo(() => {
    const step = Math.max(1, Math.min(30, minuteStep));
    const arr: string[] = [];
    for (let i = 0; i < 60; i += step) arr.push(String(i).padStart(2, '0'));
    return arr;
  }, [minuteStep]);

  const applyChange = (h: string, m: string) => {
    onChange(`${h}:${m}`);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" className={`w-full justify-start text-left font-normal ${className || ''}`}>
          <Clock className="mr-2 h-4 w-4" />
          {value ? value : 'Selecionar hora'}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[260px] p-3" align="start">
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <div className="text-xs text-muted-foreground">Hora</div>
            <Select
              value={hour}
              onValueChange={(h) => {
                setHour(h);
                applyChange(h, minute);
              }}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="max-h-64">
                {hours.map((h) => (
                  <SelectItem key={h} value={h}>{h}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <div className="text-xs text-muted-foreground">Minuto</div>
            <Select
              value={minute}
              onValueChange={(m) => {
                setMinute(m);
                applyChange(hour, m);
              }}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="max-h-64">
                {minutes.map((m) => (
                  <SelectItem key={m} value={m}>{m}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}

export default TimePicker;


