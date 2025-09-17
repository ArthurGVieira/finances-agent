import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, DoughnutController } from 'chart.js';

ChartJS.register(ArcElement, Tooltip, Legend, DoughnutController);

type DoughnutDatum = { name: string; value: number; color?: string };

type ChartBoxProps = {
    data: DoughnutDatum[];
    className?: string;
    height?: number;
};

const ChartBox = ({ data, className = "", height = 320 }: ChartBoxProps) => {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const chartRef = useRef<ChartJS | null>(null);
    const [legendPosition, setLegendPosition] = useState<'right' | 'bottom'>('right');

    const labels = useMemo(() => data.map(d => d.name), [data]);
    const values = useMemo(() => data.map(d => d.value), [data]);
    const colors = useMemo(() => data.map(d => d.color || '#6d28d9'), [data]);

    useEffect(() => {
        const mql = window.matchMedia('(max-width: 640px)');
        const updateLegendPosition = () => setLegendPosition(mql.matches ? 'bottom' : 'right');
        updateLegendPosition();
        mql.addEventListener('change', updateLegendPosition);
        return () => {
            mql.removeEventListener('change', updateLegendPosition);
        };
    }, []);

    useEffect(() => {
        if (!canvasRef.current) return;

        const ctx = canvasRef.current.getContext('2d');
        if (!ctx) return;

        if (chartRef.current) {
            chartRef.current.destroy();
            chartRef.current = null;
        }

        chartRef.current = new ChartJS(ctx, {
            type: 'doughnut',
            data: {
                labels,
                datasets: [
                    {
                        data: values,
                        backgroundColor: colors,
                        borderWidth: 0,
                        hoverOffset: 10,
                    },
                ],
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: legendPosition,
                        labels: {
                            boxWidth: 12,
                            padding: 20,
                            usePointStyle: true,
                            pointStyle: 'circle',
                            font: { family: 'Inter' },
                        },
                    },
                    tooltip: {
                        callbacks: {
                            label: (context) => {
                                const label = context.label || '';
                                const value = Number(context.raw || 0);
                                const dataset = context.dataset?.data as number[];
                                const total = dataset?.reduce((a, b) => a + b, 0) || 0;
                                const percentage = total > 0 ? Math.round((value / total) * 100) : 0;
                                const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
                                return `${label}: ${currency} (${percentage}%)`;
                            },
                        },
                        bodyFont: { family: 'Inter' },
                    },
                },
                cutout: '70%',
                animation: { animateScale: true, animateRotate: true },
            },
        });

        return () => {
            if (chartRef.current) {
                chartRef.current.destroy();
                chartRef.current = null;
            }
        };
    }, [labels, values, colors, legendPosition]);

    return (
        <div className={className}>
            <div className="h-80" style={{ height }}>
                <canvas ref={canvasRef} />
            </div>
        </div>
    );
};

export default ChartBox;
