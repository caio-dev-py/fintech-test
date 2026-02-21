'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback } from 'react';

export default function TransactionFilters({
    currentType,
    currentFrom,
    currentTo,
}: {
    currentType: string;
    currentFrom: string;
    currentTo: string;
}) {
    const router = useRouter();
    const searchParams = useSearchParams();

    const updateFilter = useCallback(
        (key: string, value: string) => {
            const params = new URLSearchParams(searchParams.toString());
            if (value) {
                params.set(key, value);
            } else {
                params.delete(key);
            }
            params.delete('page');
            router.push(`/history?${params.toString()}`);
        },
        [router, searchParams]
    );

    const typeOptions = [
        { label: 'Todas', value: 'all' },
        { label: 'Enviadas', value: 'sent' },
        { label: 'Recebidas', value: 'received' },
    ];

    return (
        <div className="glass-card rounded-2xl p-4 md:p-6">
            <div className="flex flex-col md:flex-row gap-4">
                <div className="flex gap-2">
                    {typeOptions.map((opt) => (
                        <button
                            key={opt.value}
                            onClick={() => updateFilter('type', opt.value === 'all' ? '' : opt.value)}
                            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200
                ${currentType === opt.value || (opt.value === 'all' && !currentType)
                                    ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/30'
                                    : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700'
                                }`}
                        >
                            {opt.label}
                        </button>
                    ))}
                </div>

                <div className="flex-1" />

                <div className="flex gap-3 items-center">
                    <div className="flex items-center gap-2">
                        <label className="text-xs text-zinc-500 dark:text-zinc-400 whitespace-nowrap">De:</label>
                        <input
                            type="date"
                            value={currentFrom}
                            onChange={(e) => updateFilter('from', e.target.value)}
                            className="px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700
                bg-white dark:bg-zinc-800/50 text-zinc-900 dark:text-zinc-100
                text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50
                focus:border-indigo-500 transition-all"
                        />
                    </div>
                    <div className="flex items-center gap-2">
                        <label className="text-xs text-zinc-500 dark:text-zinc-400 whitespace-nowrap">Até:</label>
                        <input
                            type="date"
                            value={currentTo}
                            onChange={(e) => updateFilter('to', e.target.value)}
                            className="px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700
                bg-white dark:bg-zinc-800/50 text-zinc-900 dark:text-zinc-100
                text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50
                focus:border-indigo-500 transition-all"
                        />
                    </div>

                    {(currentFrom || currentTo) && (
                        <button
                            onClick={() => {
                                const params = new URLSearchParams(searchParams.toString());
                                params.delete('from');
                                params.delete('to');
                                params.delete('page');
                                router.push(`/history?${params.toString()}`);
                            }}
                            className="text-xs text-zinc-400 hover:text-red-400 transition-colors"
                        >
                            Limpar
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
