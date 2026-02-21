'use client';

import { useState } from 'react';
import { transferFunds } from '@/app/actions/transfer';
import { useToastStore } from '@/stores/useToastStore';
import { useRouter } from 'next/navigation';
import DOMPurify from 'dompurify';

export default function TransferPage() {
    const [recipientEmail, setRecipientEmail] = useState('');
    const [amount, setAmount] = useState('');
    const [description, setDescription] = useState('');
    const [loading, setLoading] = useState(false);
    const [step, setStep] = useState<'form' | 'confirm'>('form');
    const addToast = useToastStore((s) => s.addToast);
    const router = useRouter();

    const parsedAmount = parseFloat(amount.replace(',', '.'));

    const handleContinue = (e: React.FormEvent) => {
        e.preventDefault();

        const cleanEmail = DOMPurify.sanitize(recipientEmail.trim().toLowerCase());
        if (!cleanEmail) {
            addToast('error', 'Informe o e-mail do destinatário.');
            return;
        }
        if (isNaN(parsedAmount) || parsedAmount <= 0) {
            addToast('error', 'Informe um valor válido.');
            return;
        }
        setStep('confirm');
    };

    const handleConfirm = async () => {
        setLoading(true);

        const result = await transferFunds({
            recipient_email: DOMPurify.sanitize(recipientEmail.trim().toLowerCase()),
            amount: parsedAmount,
            description: DOMPurify.sanitize(description.trim()),
        });

        if (result.success) {
            addToast('success', result.message);
            setRecipientEmail('');
            setAmount('');
            setDescription('');
            setStep('form');
            router.refresh();
        } else {
            addToast('error', result.message);
        }

        setLoading(false);
    };

    return (
        <div className="max-w-lg mx-auto animate-fade-in">
            <div className="mb-8">
                <h1 className="text-2xl md:text-3xl font-bold">Transferir</h1>
                <p className="text-zinc-500 dark:text-zinc-400 text-sm mt-1">Envie dinheiro de forma segura e instantânea</p>
            </div>

            {step === 'form' ? (
                <form onSubmit={handleContinue} className="glass-card rounded-2xl p-6 md:p-8 space-y-5">
                    <div className="flex items-center gap-2 mb-2">
                        <div className="w-8 h-8 rounded-full bg-indigo-500 text-white text-sm font-bold flex items-center justify-center">1</div>
                        <div className="flex-1 h-0.5 bg-zinc-200 dark:bg-zinc-700 rounded" />
                        <div className="w-8 h-8 rounded-full bg-zinc-200 dark:bg-zinc-700 text-zinc-400 text-sm font-bold flex items-center justify-center">2</div>
                    </div>

                    <div>
                        <label htmlFor="recipientEmail" className="block text-sm font-medium text-zinc-600 dark:text-zinc-400 mb-1.5">
                            E-mail do destinatário
                        </label>
                        <input
                            id="recipientEmail"
                            type="email"
                            value={recipientEmail}
                            onChange={(e) => setRecipientEmail(e.target.value)}
                            placeholder="destinatario@email.com"
                            required
                            className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-700
                bg-white dark:bg-zinc-800/50 text-zinc-900 dark:text-zinc-100
                placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50
                focus:border-indigo-500 transition-all duration-200"
                        />
                    </div>

                    <div>
                        <label htmlFor="amount" className="block text-sm font-medium text-zinc-600 dark:text-zinc-400 mb-1.5">
                            Valor (R$)
                        </label>
                        <div className="relative">
                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400 font-medium">R$</span>
                            <input
                                id="amount"
                                type="text"
                                inputMode="decimal"
                                value={amount}
                                onChange={(e) => setAmount(e.target.value.replace(/[^0-9.,]/g, ''))}
                                placeholder="0,00"
                                required
                                className="w-full pl-12 pr-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-700
                  bg-white dark:bg-zinc-800/50 text-zinc-900 dark:text-zinc-100
                  placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50
                  focus:border-indigo-500 transition-all duration-200 text-lg font-semibold"
                            />
                        </div>
                    </div>

                    <div>
                        <label htmlFor="description" className="block text-sm font-medium text-zinc-600 dark:text-zinc-400 mb-1.5">
                            Descrição <span className="text-zinc-400">(opcional)</span>
                        </label>
                        <input
                            id="description"
                            type="text"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Ex: Almoço, aluguel..."
                            maxLength={200}
                            className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-700
                bg-white dark:bg-zinc-800/50 text-zinc-900 dark:text-zinc-100
                placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50
                focus:border-indigo-500 transition-all duration-200"
                        />
                    </div>

                    <button
                        type="submit"
                        className="w-full py-3 px-4 rounded-xl text-white font-semibold text-sm
              bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700
              focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:ring-offset-2
              dark:focus:ring-offset-zinc-900 transition-all duration-200
              transform hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-indigo-500/30"
                    >
                        Continuar
                    </button>
                </form>
            ) : (
                <div className="glass-card rounded-2xl p-6 md:p-8 space-y-6">
                    <div className="flex items-center gap-2 mb-2">
                        <div className="w-8 h-8 rounded-full bg-indigo-500 text-white text-sm font-bold flex items-center justify-center">
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                        </div>
                        <div className="flex-1 h-0.5 bg-indigo-500 rounded" />
                        <div className="w-8 h-8 rounded-full bg-indigo-500 text-white text-sm font-bold flex items-center justify-center">2</div>
                    </div>

                    <div className="text-center py-4">
                        <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-2">Você está enviando</p>
                        <p className="text-4xl font-bold bg-gradient-to-r from-indigo-500 to-purple-600 bg-clip-text text-transparent">
                            R$ {parsedAmount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </p>
                        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-3">
                            para <span className="font-medium text-zinc-700 dark:text-zinc-300">{recipientEmail}</span>
                        </p>
                        {description && <p className="text-xs text-zinc-400 mt-1">&quot;{description}&quot;</p>}
                    </div>

                    <div className="flex gap-3">
                        <button
                            onClick={() => setStep('form')}
                            disabled={loading}
                            className="flex-1 py-3 px-4 rounded-xl text-sm font-medium border border-zinc-200
                dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800
                transition-all duration-200 disabled:opacity-50"
                        >
                            Voltar
                        </button>
                        <button
                            onClick={handleConfirm}
                            disabled={loading}
                            className="flex-1 py-3 px-4 rounded-xl text-white font-semibold text-sm
                bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700
                focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:ring-offset-2
                dark:focus:ring-offset-zinc-900 disabled:opacity-50 disabled:cursor-not-allowed
                transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98]
                shadow-lg shadow-emerald-500/30"
                        >
                            {loading ? (
                                <span className="flex items-center justify-center gap-2">
                                    <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                                        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" className="opacity-25" />
                                        <path fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" className="opacity-75" />
                                    </svg>
                                    Transferindo...
                                </span>
                            ) : (
                                'Confirmar transferência'
                            )}
                        </button>
                    </div>
                </div>
            )}

            <div className="mt-6 flex items-start gap-3 p-4 rounded-xl bg-zinc-100/50 dark:bg-zinc-800/30
        border border-zinc-200/50 dark:border-zinc-700/30">
                <svg className="w-5 h-5 text-emerald-500 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
                <div>
                    <p className="text-xs font-medium text-zinc-600 dark:text-zinc-300">Transação segura</p>
                    <p className="text-xs text-zinc-400 mt-0.5">Todas as transferências são validadas e processadas de forma atômica no servidor.</p>
                </div>
            </div>
        </div>
    );
}
