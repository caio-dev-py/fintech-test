import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import BalanceCard from '@/components/dashboard/BalanceCard';
import SpendingChart from '@/components/dashboard/SpendingChart';
import RecentTransactions from '@/components/dashboard/RecentTransactions';
import type { Transaction } from '@/lib/types';

interface TransactionRow {
    id: string;
    sender_id: string;
    recipient_id: string;
    amount: number;
    description: string | null;
    type: string;
    status: string;
    created_at: string;
}

interface ChartRow {
    amount: number;
    created_at: string;
    sender_id: string;
    recipient_id: string;
}

export default async function DashboardPage() {
    const supabase = await createClient();
    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) redirect('/login');

    const { data: account } = await supabase
        .from('accounts')
        .select('balance, currency')
        .eq('user_id', user.id)
        .single();

    const { data: transactions } = await supabase
        .from('transactions')
        .select('*')
        .or(`sender_id.eq.${user.id},recipient_id.eq.${user.id}`)
        .order('created_at', { ascending: false })
        .limit(10);

    const enrichedTransactions: Transaction[] = await Promise.all(
        ((transactions as TransactionRow[] | null) || []).map(async (tx: TransactionRow) => {
            const { data: sender } = await supabase
                .from('profiles')
                .select('full_name, email')
                .eq('id', tx.sender_id)
                .single();

            const { data: recipient } = await supabase
                .from('profiles')
                .select('full_name, email')
                .eq('id', tx.recipient_id)
                .single();

            return {
                ...tx,
                description: tx.description || '',
                type: tx.type as 'transfer',
                status: tx.status as 'completed' | 'failed',
                sender_name: sender?.full_name || 'Desconhecido',
                sender_email: sender?.email || '',
                recipient_name: recipient?.full_name || 'Desconhecido',
                recipient_email: recipient?.email || '',
            };
        })
    );

    // Calculate spending data for the chart (last 7 days)
    const now = new Date();
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    const { data: chartTransactions } = await supabase
        .from('transactions')
        .select('amount, created_at, sender_id, recipient_id')
        .or(`sender_id.eq.${user.id},recipient_id.eq.${user.id}`)
        .gte('created_at', sevenDaysAgo.toISOString())
        .order('created_at', { ascending: true });

    const spendingByDay: Record<string, { sent: number; received: number }> = {};
    for (let i = 6; i >= 0; i--) {
        const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
        const key = date.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit' });
        spendingByDay[key] = { sent: 0, received: 0 };
    }

    ((chartTransactions as ChartRow[] | null) || []).forEach((tx: ChartRow) => {
        const date = new Date(tx.created_at);
        const key = date.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit' });
        if (spendingByDay[key]) {
            if (tx.sender_id === user.id) {
                spendingByDay[key].sent += Number(tx.amount);
            } else {
                spendingByDay[key].received += Number(tx.amount);
            }
        }
    });

    const chartData = Object.entries(spendingByDay).map(([name, data]) => ({
        name,
        enviado: data.sent,
        recebido: data.received,
    }));

    const totalSent = enrichedTransactions
        .filter((tx: Transaction) => tx.sender_id === user.id)
        .reduce((sum: number, tx: Transaction) => sum + Number(tx.amount), 0);

    const totalReceived = enrichedTransactions
        .filter((tx: Transaction) => tx.recipient_id === user.id)
        .reduce((sum: number, tx: Transaction) => sum + Number(tx.amount), 0);

    return (
        <div className="space-y-6 animate-fade-in">
            <div>
                <h1 className="text-2xl md:text-3xl font-bold">Dashboard</h1>
                <p className="text-zinc-500 dark:text-zinc-400 text-sm mt-1">Visão geral das suas finanças</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
                <BalanceCard balance={account?.balance ?? 0} currency={account?.currency ?? 'BRL'} />

                <div className="glass-card rounded-2xl p-6 animate-fade-in-delay-2">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center">
                            <svg className="w-5 h-5 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 11l5-5m0 0l5 5m-5-5v12" />
                            </svg>
                        </div>
                        <span className="text-sm text-zinc-500 dark:text-zinc-400">Enviado</span>
                    </div>
                    <p className="text-2xl font-bold text-red-500">- R$ {totalSent.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                    <p className="text-xs text-zinc-400 mt-1">Últimas 10 transações</p>
                </div>

                <div className="glass-card rounded-2xl p-6 animate-fade-in-delay-3">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                            <svg className="w-5 h-5 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 13l-5 5m0 0l-5-5m5 5V6" />
                            </svg>
                        </div>
                        <span className="text-sm text-zinc-500 dark:text-zinc-400">Recebido</span>
                    </div>
                    <p className="text-2xl font-bold text-emerald-500">+ R$ {totalReceived.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                    <p className="text-xs text-zinc-400 mt-1">Últimas 10 transações</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 md:gap-6">
                <div className="lg:col-span-3 glass-card rounded-2xl p-6 animate-fade-in-delay-3">
                    <h2 className="text-lg font-semibold mb-4">Movimentação — Últimos 7 dias</h2>
                    <SpendingChart data={chartData} />
                </div>

                <div className="lg:col-span-2 glass-card rounded-2xl p-6 animate-fade-in-delay-4">
                    <h2 className="text-lg font-semibold mb-4">Transações recentes</h2>
                    <RecentTransactions transactions={enrichedTransactions.slice(0, 5)} currentUserId={user.id} />
                </div>
            </div>
        </div>
    );
}
