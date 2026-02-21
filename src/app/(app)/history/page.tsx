import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import TransactionFilters from '@/components/history/TransactionFilters';
import TransactionTable from '@/components/history/TransactionTable';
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

interface HistoryPageProps {
    searchParams: Promise<{
        type?: string;
        from?: string;
        to?: string;
        page?: string;
    }>;
}

const PAGE_SIZE = 10;

export default async function HistoryPage({ searchParams }: HistoryPageProps) {
    const params = await searchParams;
    const supabase = await createClient();
    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) redirect('/login');

    const currentPage = Math.max(1, parseInt(params.page || '1'));
    const type = params.type || 'all';
    const from = params.from || '';
    const to = params.to || '';

    let query = supabase.from('transactions').select('*', { count: 'exact' });

    if (type === 'sent') {
        query = query.eq('sender_id', user.id);
    } else if (type === 'received') {
        query = query.eq('recipient_id', user.id);
    } else {
        query = query.or(`sender_id.eq.${user.id},recipient_id.eq.${user.id}`);
    }

    if (from) {
        query = query.gte('created_at', new Date(from).toISOString());
    }
    if (to) {
        const endDate = new Date(to);
        endDate.setHours(23, 59, 59, 999);
        query = query.lte('created_at', endDate.toISOString());
    }

    const offset = (currentPage - 1) * PAGE_SIZE;
    query = query.order('created_at', { ascending: false }).range(offset, offset + PAGE_SIZE - 1);

    const { data: transactions, count } = await query;
    const totalPages = Math.ceil((count || 0) / PAGE_SIZE);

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

    return (
        <div className="space-y-6 animate-fade-in">
            <div>
                <h1 className="text-2xl md:text-3xl font-bold">Histórico</h1>
                <p className="text-zinc-500 dark:text-zinc-400 text-sm mt-1">Todas as suas transações em um só lugar</p>
            </div>

            <TransactionFilters currentType={type} currentFrom={from} currentTo={to} />

            <TransactionTable
                transactions={enrichedTransactions}
                currentUserId={user.id}
                currentPage={currentPage}
                totalPages={totalPages}
                totalCount={count || 0}
            />
        </div>
    );
}
