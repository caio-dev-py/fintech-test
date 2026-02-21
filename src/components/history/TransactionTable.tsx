'use client';

import { Transaction } from '@/lib/types';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useRouter, useSearchParams } from 'next/navigation';

export default function TransactionTable({
    transactions,
    currentUserId,
    currentPage,
    totalPages,
    totalCount,
}: {
    transactions: Transaction[];
    currentUserId: string;
    currentPage: number;
    totalPages: number;
    totalCount: number;
}) {
    const router = useRouter();
    const searchParams = useSearchParams();

    const goToPage = (page: number) => {
        const params = new URLSearchParams(searchParams.toString());
        params.set('page', page.toString());
        router.push(`/history?${params.toString()}`);
    };

    if (!transactions || transactions.length === 0) {
        return (
            <div className="glass-card rounded-2xl p-12 text-center">
                <svg className="w-16 h-16 mx-auto mb-4 text-zinc-300 dark:text-zinc-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
                <p className="text-zinc-500 dark:text-zinc-400 text-lg font-medium">
                    Nenhuma transação encontrada
                </p>
                <p className="text-zinc-400 text-sm mt-1">
                    Tente ajustar os filtros ou faça sua primeira transferência
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
                {totalCount} transação{totalCount !== 1 ? 'ões' : ''} encontrada{totalCount !== 1 ? 's' : ''}
            </p>

            {/* Table (desktop) */}
            <div className="glass-card rounded-2xl overflow-hidden hidden md:block">
                <table className="w-full">
                    <thead>
                        <tr className="border-b border-zinc-100 dark:border-zinc-800">
                            <th className="text-left px-6 py-4 text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Tipo</th>
                            <th className="text-left px-6 py-4 text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Pessoa</th>
                            <th className="text-left px-6 py-4 text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Descrição</th>
                            <th className="text-right px-6 py-4 text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Valor</th>
                            <th className="text-right px-6 py-4 text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Data</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-50 dark:divide-zinc-800/50">
                        {transactions.map((tx) => {
                            const isSender = tx.sender_id === currentUserId;
                            return (
                                <tr key={tx.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-800/30 transition-colors">
                                    <td className="px-6 py-4">
                                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium ${isSender ? 'bg-red-500/10 text-red-500' : 'bg-emerald-500/10 text-emerald-500'
                                            }`}>
                                            {isSender ? (
                                                <>
                                                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 11l5-5m0 0l5 5m-5-5v12" />
                                                    </svg>
                                                    Enviada
                                                </>
                                            ) : (
                                                <>
                                                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 13l-5 5m0 0l-5-5m5 5V6" />
                                                    </svg>
                                                    Recebida
                                                </>
                                            )}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div>
                                            <p className="text-sm font-medium">{isSender ? tx.recipient_name : tx.sender_name}</p>
                                            <p className="text-xs text-zinc-400">{isSender ? tx.recipient_email : tx.sender_email}</p>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <p className="text-sm text-zinc-500 dark:text-zinc-400 truncate max-w-[200px]">{tx.description || '—'}</p>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <p className={`text-sm font-semibold ${isSender ? 'text-red-500' : 'text-emerald-500'}`}>
                                            {isSender ? '-' : '+'} R$ {Number(tx.amount).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                        </p>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <p className="text-sm text-zinc-500 dark:text-zinc-400">
                                            {format(new Date(tx.created_at), "dd MMM yyyy, HH:mm", { locale: ptBR })}
                                        </p>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            {/* Cards (mobile) */}
            <div className="md:hidden space-y-3">
                {transactions.map((tx) => {
                    const isSender = tx.sender_id === currentUserId;
                    return (
                        <div key={tx.id} className="glass-card rounded-xl p-4">
                            <div className="flex items-center justify-between mb-2">
                                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-xs font-medium ${isSender ? 'bg-red-500/10 text-red-500' : 'bg-emerald-500/10 text-emerald-500'
                                    }`}>
                                    {isSender ? 'Enviada' : 'Recebida'}
                                </span>
                                <p className={`text-sm font-semibold ${isSender ? 'text-red-500' : 'text-emerald-500'}`}>
                                    {isSender ? '-' : '+'} R$ {Number(tx.amount).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                </p>
                            </div>
                            <p className="text-sm font-medium">{isSender ? tx.recipient_name : tx.sender_name}</p>
                            {tx.description && <p className="text-xs text-zinc-400 mt-1">{tx.description}</p>}
                            <p className="text-xs text-zinc-400 mt-2">
                                {format(new Date(tx.created_at), "dd MMM yyyy, HH:mm", { locale: ptBR })}
                            </p>
                        </div>
                    );
                })}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 pt-4">
                    <button
                        onClick={() => goToPage(currentPage - 1)}
                        disabled={currentPage <= 1}
                        className="px-3 py-2 rounded-xl text-sm border border-zinc-200 dark:border-zinc-700
              hover:bg-zinc-50 dark:hover:bg-zinc-800 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                    >
                        ‹ Anterior
                    </button>

                    <div className="flex gap-1">
                        {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                            let page: number;
                            if (totalPages <= 5) {
                                page = i + 1;
                            } else if (currentPage <= 3) {
                                page = i + 1;
                            } else if (currentPage >= totalPages - 2) {
                                page = totalPages - 4 + i;
                            } else {
                                page = currentPage - 2 + i;
                            }
                            return (
                                <button
                                    key={page}
                                    onClick={() => goToPage(page)}
                                    className={`w-10 h-10 rounded-xl text-sm font-medium transition-all ${page === currentPage
                                            ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/30'
                                            : 'hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-400'
                                        }`}
                                >
                                    {page}
                                </button>
                            );
                        })}
                    </div>

                    <button
                        onClick={() => goToPage(currentPage + 1)}
                        disabled={currentPage >= totalPages}
                        className="px-3 py-2 rounded-xl text-sm border border-zinc-200 dark:border-zinc-700
              hover:bg-zinc-50 dark:hover:bg-zinc-800 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                    >
                        Próximo ›
                    </button>
                </div>
            )}
        </div>
    );
}
