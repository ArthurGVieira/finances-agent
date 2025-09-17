
import React from 'react';
import { ArrowUp, ArrowDown } from 'lucide-react';

type SummaryCardProps = {
    title: string;
    value: string;
    change?: {
        value: string;
        isPositive: boolean;
        percentage?: number;
    };
    icon: React.ReactNode;
    progress?: number;
    subtext?: string;
    subtextIcon?: React.ReactNode;
    color?: string;
    colorizeValue?: boolean;
};

const SummaryCard = ({ title, value, change, icon, progress, subtext, subtextIcon, color = 'primary', colorizeValue = false }: SummaryCardProps) => {
    const getGradientColor = () => {
        switch (color) {
            case 'warning': return 'from-warning to-orange-500';
            case 'danger': return 'from-danger to-pink-500';
            case 'success': return 'from-success to-emerald-500';
            case 'info': return 'from-info to-blue-400';
            case 'purple': return 'from-purple-500 to-indigo-500';
            default: return 'from-primary to-secondary';
        }
    };

    const inferredPositive = change?.isPositive ?? !String(value).trim().startsWith('-');
    const valueColorClass = colorizeValue
        ? (inferredPositive ? 'text-green-600' : 'text-red-600')
        : 'text-gray-900 dark:text-gray-100';

    return (
        <div className="modern-card p-5 overflow-hidden transform transition-transform duration-300 hover:-translate-y-1">
            <div className="flex justify-between items-start">
                <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{title}</p>
                    <p className={`text-2xl font-semibold mt-1 ${valueColorClass}`}>{value}</p>
                    {change && (
                        <div className="flex items-center mt-2">
                            <div className={`w-8 h-8 rounded-full ${change.isPositive ? 'bg-green-100 dark:bg-green-900' : 'bg-red-100 dark:bg-red-900'} flex items-center justify-center mr-2 shadow-sm`}>
                                <span className={`text-xs ${change.isPositive ? 'text-success dark:text-green-400' : 'text-danger dark:text-red-400'}`}>
                                    {change.isPositive ? (
                                        <ArrowUp className="h-3 w-3" />
                                    ) : (
                                        <ArrowDown className="h-3 w-3" />
                                    )}
                                </span>
                            </div>
                            <p className={`text-xs font-medium ${change.isPositive ? 'text-success dark:text-green-400' : 'text-danger dark:text-red-400'}`}>
                                {change.value}
                            </p>
                        </div>
                    )}
                    {subtext && !change && (
                        <div className="flex items-center mt-2">
                            <div className="w-8 h-8 rounded-full bg-purple-100 dark:bg-purple-900 flex items-center justify-center mr-2 shadow-sm">
                                <span className="text-xs text-primary dark:text-purple-300">
                                    {subtextIcon || (
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" viewBox="0 0 24 24" stroke="currentColor" fill="none">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                    )}
                                </span>
                            </div>
                            <p className="text-xs font-medium text-gray-600 dark:text-gray-300">{subtext}</p>
                        </div>
                    )}
                    {progress !== undefined && (
                        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mt-3">
                            <div
                                className="bg-success h-2 rounded-full shadow-sm"
                                style={{ width: `${progress}%` }}
                            />
                        </div>
                    )}
                </div>
                <div className={`p-3 rounded-lg bg-gradient-to-br ${getGradientColor()} text-white shadow-lg`}>
                    {icon}
                </div>
            </div>
        </div>
    );
};

export default SummaryCard;
