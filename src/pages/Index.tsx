
import { useState, useEffect } from 'react';
import Layout from '../components/layout/Layout';
import FixedTransactions from '@/components/transactions/FixedTransactions';
import InstallmentTransactions from '@/components/transactions/InstallmentTransactions';
import TransactionsTable from '../components/transactions/TransactionsTable';
import CategoriesManager from '@/components/categories/CategoriesManager';
import RemindersManager from '@/components/reminders/RemindersManager';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { LayoutDashboard, List } from "lucide-react";

// Componentes refatorados
import SummarySection from '../components/dashboard/SummarySection';
import ChartsSection from '../components/dashboard/ChartsSection';
import RecentTransactionsSection from '../components/dashboard/RecentTransactionsSection';
import CollapsibleSection from '../components/transactions/CollapsibleSection';
import { Calendar, CreditCard } from 'lucide-react';
import { clearAllCache } from '../services/cacheService';

const Index = () => {
    const [activeTab, setActiveTab] = useState("dashboard");

    useEffect(() => {
        return () => {
            clearAllCache();
        };
    }, []);

    const healthMetrics = [
        { title: 'Nível de endividamento', value: 'Baixo', percentage: 25, color: '#10b981' },
        { title: 'Reserva financeira', value: '3 meses', percentage: 60, color: '#3b82f6' },
        { title: 'Gastos essenciais', value: '55% da renda', percentage: 55, color: '#f59e0b' },
    ];

    return (
        <Layout>
            <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-8">
                <TabsList className="grid grid-cols-2 w-full h-100 p-1 bg-gray-100 dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 rounded-lg">
                    <TabsTrigger
                        value="dashboard"
                        className="flex items-center gap-2 px-6 py-2 data-[state=active]:bg-white dark:data-[state=active]:bg-gray-700 data-[state=active]:shadow-md"
                    >
                        <LayoutDashboard className="h-4 w-4" />
                        Dashboard
                    </TabsTrigger>
                    <TabsTrigger
                        value="expenses"
                        className="flex items-center gap-2 px-6 py-2 data-[state=active]:bg-white dark:data-[state=active]:bg-gray-700 data-[state=active]:shadow-md"
                    >
                        <List className="h-4 w-4" />
                        Transações
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="dashboard" className="mt-6">
                    <SummarySection />

                    <ChartsSection healthMetrics={healthMetrics} />

                    <RecentTransactionsSection />
                </TabsContent>

                <TabsContent value="expenses" className="mt-6">
                    <TransactionsTable />

                    <CollapsibleSection
                        title="Transações Fixas"
                        icon={<Calendar className="h-5 w-5" strokeWidth={1.5} />}
                        defaultOpen={false}
                    >
                        <FixedTransactions />
                    </CollapsibleSection>

                    <CollapsibleSection
                        title="Transações Parceladas"
                        icon={<CreditCard className="h-5 w-5" strokeWidth={1.5} />}
                        defaultOpen={false}
                    >
                        <InstallmentTransactions />
                    </CollapsibleSection>

                    <CollapsibleSection
                        title="Categorias"
                        icon={<List className="h-5 w-5" strokeWidth={1.5} />}
                        defaultOpen={false}
                    >
                        <CategoriesManager />
                    </CollapsibleSection>

                    <CollapsibleSection
                        title="Lembretes"
                        icon={<Calendar className="h-5 w-5" strokeWidth={1.5} />}
                        defaultOpen={false}
                    >
                        <RemindersManager />
                    </CollapsibleSection>
                </TabsContent>
            </Tabs>
        </Layout>
    );
};

export default Index;
