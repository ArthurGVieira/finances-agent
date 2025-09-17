import React, { useMemo, useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';

type MonthPickerProps = {
    year: number;
    monthIndex: number; // 0-11
    onChange: (year: number, monthIndex: number) => void | Promise<void>;
    className?: string;
};

const monthLabels = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

export function MonthPicker({ year, monthIndex, onChange, className }: MonthPickerProps) {
    const [open, setOpen] = useState(false);
    const [viewYear, setViewYear] = useState(year);

    useEffect(() => {
        setViewYear(year);
    }, [year]);

    const label = useMemo(() => {
        const date = new Date(year, monthIndex, 1);
        const monthName = date.toLocaleDateString('pt-BR', { month: 'long' });
        return `${monthName.charAt(0).toUpperCase()}${monthName.slice(1)}, ${year}`;
    }, [year, monthIndex]);

    const shortLabel = useMemo(() => {
        const date = new Date(year, monthIndex, 1);
        const shortMonth = date.toLocaleDateString('pt-BR', { month: 'short' });
        return `${shortMonth}/${String(year).slice(-2)}`;
    }, [year, monthIndex]);

    const handleSelect = async (m: number) => {
        await onChange(viewYear, m);
        setOpen(false);
    };

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    variant="outline"
                    size="sm"
                    className={`justify-between gap-1 sm:gap-2 w-full sm:w-auto h-9 sm:h-10 px-2 sm:px-3 ${className || ''}`}
                >
                    <Calendar className="h-4 w-4" />
                    <span className="truncate capitalize hidden sm:inline text-gray-900 dark:text-white">{label}</span>
                    <span className="truncate capitalize inline sm:hidden text-gray-900 dark:text-white">{shortLabel}</span>
                    <ChevronDown className="h-4 w-4 opacity-70" />
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[260px] sm:w-[320px] p-2 sm:p-3" align="end">
                <div className="flex items-center justify-between mb-2">
                    <Button variant="ghost" size="icon" className="h-8 w-8 sm:h-9 sm:w-9" onClick={() => setViewYear(viewYear - 1)} aria-label="Ano anterior">
                        <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <span className="font-medium text-sm sm:text-base">{viewYear}</span>
                    <Button variant="ghost" size="icon" className="h-8 w-8 sm:h-9 sm:w-9" onClick={() => setViewYear(viewYear + 1)} aria-label="Próximo ano">
                        <ChevronRight className="h-4 w-4" />
                    </Button>
                </div>
                <div className="grid grid-cols-3 gap-2">
                    {monthLabels.map((m, idx) => {
                        const isSelected = viewYear === year && idx === monthIndex;
                        return (
                            <Button
                                key={m}
                                type="button"
                                variant={isSelected ? 'default' : 'secondary'}
                                size="sm"
                                className={`capitalize h-8 sm:h-9 px-2 sm:px-3 text-xs sm:text-sm ${isSelected ? 'text-white' : 'bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white'}`}
                                onClick={() => handleSelect(idx)}
                            >
                                {m}
                            </Button>
                        );
                    })}
                </div>
            </PopoverContent>
        </Popover>
    );
}

export default MonthPicker;


