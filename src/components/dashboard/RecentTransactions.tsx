import { Transaction } from '@/lib/types';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export default function RecentTransactions({
    transactions,
    currentUserId,
}: {
    transactions: Transaction[];
    currentUserId: string;
}) {
    if (!transactions || transactions.length === 0) {
        return (
            <div className="flex items-center justify-center h-48 text-zinc-400">
                <div className="text-center">
                    <svg className="w-10 h-10 mx-auto mb-2 opacity-40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </svg>
                    <p className="text-sm">Nenhuma transação ainda</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-3">
            {transactions.map((tx) => {
                const isSender = tx.sender_id === currentUserId;
                const displayName = isSender ? tx.recipient_name : tx.sender_name;
                const displayEmail = isSender ? tx.recipient_email : tx.sender_email;

                return (
                    <div
                        key={tx.id}
                        className="flex items-center gap-3 p-3 rounded-xl hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors"
                    >
                        <div
                            className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold text-white ${isSender
                                    ? 'bg-gradient-to-br from-red-400 to-red-600'
                                    : 'bg-gradient-to-br from-emerald-400 to-emerald-600'
                                }`}
                        >
                            {isSender ? (
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 11l5-5m0 0l5 5m-5-5v12" />
                                </svg>
                            ) : (
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 13l-5 5m0 0l-5-5m5 5V6" />
                                </svg>
                            )}
                        </div>

                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">
                                {displayName || displayEmail || 'Usuário'}
                            </p>
                            <p className="text-xs text-zinc-400 truncate">
                                {tx.description || (isSender ? 'Transferência enviada' : 'Transferência recebida')}
                            </p>
                        </div>

                        <div className="text-right">
                            <p
                                className={`text-sm font-semibold ${isSender ? 'text-red-500' : 'text-emerald-500'
                                    }`}
                            >
                                {isSender ? '-' : '+'} R${' '}
                                {Number(tx.amount).toLocaleString('pt-BR', {
                                    minimumFractionDigits: 2,
                                })}
                            </p>
                            <p className="text-[11px] text-zinc-400">
                                {formatDistanceToNow(new Date(tx.created_at), {
                                    addSuffix: true,
                                    locale: ptBR,
                                })}
                            </p>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
