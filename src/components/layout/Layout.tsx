
import React, { useState, useEffect } from 'react';
import { Sun, Moon, ChevronDown, Calendar, LogOut, User, RefreshCw } from "lucide-react";
import MonthPicker from '@/components/ui/month-picker';
import { useAuth } from '@/context/AuthContext';
import { useTransactions } from '@/context/TransactionContext';
import { useCategories } from '@/context/CategoryContext';
import { useReminders } from '@/context/ReminderContext';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

type LayoutProps = {
    children: React.ReactNode;
};

export default function Layout({ children }: LayoutProps) {
    const { user, signOut } = useAuth();
    const { refreshTransactions, selectedYear, selectedMonth, setSelectedMonth } = useTransactions();
    const { refresh: refreshCategories } = useCategories();
    const { refresh: refreshReminders } = useReminders();
    const [darkMode, setDarkMode] = useState(false);
    const [isRefreshing, setIsRefreshing] = useState(false);

    // Verifica se o modo escuro está salvo nas preferências
    useEffect(() => {
        if (localStorage.getItem('darkMode') === 'enabled') {
            setDarkMode(true);
            document.documentElement.classList.add('dark');
        }
    }, []);

    // Função para alternar entre modo claro e escuro
    const toggleDarkMode = () => {
        if (darkMode) {
            document.documentElement.classList.remove('dark');
            localStorage.setItem('darkMode', 'disabled');
        } else {
            document.documentElement.classList.add('dark');
            localStorage.setItem('darkMode', 'enabled');
        }
        setDarkMode(!darkMode);
    };

    const handleSignOut = async () => {
        await signOut();
    };

    const handleRefresh = async () => {
        setIsRefreshing(true);
        try {
            await Promise.all([
                refreshTransactions(),
                refreshCategories(),
                refreshReminders(),
            ]);
            toast.success("Dados atualizados com sucesso!");
        } catch (error) {
            toast.error("Erro ao atualizar os dados");
            console.error("Error refreshing data:", error);
        } finally {
            setIsRefreshing(false);
        }
    };

    const handleMonthInputChange = async (value: string) => {
        // value format: YYYY-MM
        if (!value) return;
        const [y, m] = value.split('-').map(Number);
        if (Number.isFinite(y) && Number.isFinite(m)) {
            await setSelectedMonth(y, Math.max(0, Math.min(11, m - 1)));
        }
    };

    // Get user initials for avatar
    const getUserInitials = () => {
        if (!user || !user.email) return "U";
        return user.email.charAt(0).toUpperCase();
    };

    return (
        <div className="min-h-screen">
            <header className="bg-white dark:bg-dark-card border-b border-gray-100 dark:border-gray-700 shadow-sm mb-8">
                <div className="container mx-auto px-4 md:px-6 max-w-7xl
                  flex flex-col md:flex-row justify-between
                  items-center py-8 lg:gap-4 gap-6">
                    <div className="flex items-center group">
                        <div className="relative">
                            <img 
                                src="/logo.png" 
                                alt="FinancesAgent" 
                                className="h-12 md:h-14 w-auto transition-transform duration-300 group-hover:scale-105 drop-shadow-lg" 
                            />
                            <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-secondary/20 rounded-xl blur-xl -z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                        </div>
                        <div className="ml-3 md:ml-6 space-y-1">
                            <h1 className="text-2xl md:text-3xl font-extrabold bg-gradient-to-r from-primary via-purple-600 to-secondary bg-clip-text text-transparent tracking-tight">
                                Finances Agent
                            </h1>
                            <p className="text-xs md:text-sm font-medium text-gray-600 dark:text-gray-400 tracking-wide">
                                Seu assistente financeiro inteligente
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        {/* Refresh button */}
                        <Button 
                            variant="outline" 
                            size="sm" 
                            onClick={handleRefresh} 
                            disabled={isRefreshing}
                            className="text-gray-600 dark:text-gray-300"
                        >
                            <RefreshCw className={`h-4 w-4 lg:mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
                            <div className='hidden lg:block'>
                                {isRefreshing ? 'Atualizando...' : 'Atualizar dados'}
                            </div>
                        </Button>

                        <div className="relative group min-w-[140px] sm:min-w-[180px]">
                            <MonthPicker
                                year={selectedYear}
                                monthIndex={selectedMonth}
                                onChange={async (y, m) => {
                                    await setSelectedMonth(y, m);
                                }}
                            />
                        </div>

                        <button
                            onClick={toggleDarkMode}
                            className="p-2 rounded-lg bg-white dark:bg-gray-700 border-2 border-gray-200 dark:border-gray-600 shadow-sm hover:shadow-md transition-all duration-200"
                        >
                            {darkMode ? <Sun className="text-yellow-400 h-5 w-5" strokeWidth={1.5} /> : <Moon className="text-gray-700 h-5 w-5" strokeWidth={1.5} />}
                        </button>

                        {/* User dropdown menu */}
                        <DropdownMenu>
                            <DropdownMenuTrigger className="focus:outline-none">
                                <Avatar className="h-10 w-10 bg-primary/10 hover:bg-primary/20 transition-colors border-2 border-gray-200 dark:border-gray-600">
                                    <AvatarFallback className="bg-primary/10 text-primary font-medium">
                                        {getUserInitials()}
                                    </AvatarFallback>
                                </Avatar>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-56">
                                <DropdownMenuLabel>
                                    <div className="font-normal text-sm text-gray-500">Conectado como</div>
                                    <div className="font-medium truncate">{user?.email}</div>
                                </DropdownMenuLabel>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem onClick={handleSignOut} className="text-red-600 cursor-pointer">
                                    <LogOut className="mr-2 h-4 w-4" />
                                    <span>Sair</span>
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </div>
            </header>
            <main className="container mx-auto px-4 md:px-6 max-w-7xl">
                {children}
            </main>
        </div>
    );
}
