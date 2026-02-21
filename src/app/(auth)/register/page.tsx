'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useToastStore } from '@/stores/useToastStore';
import DOMPurify from 'dompurify';

export default function RegisterPage() {
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const router = useRouter();
    const addToast = useToastStore((s) => s.addToast);

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        // Sanitize inputs
        const cleanName = DOMPurify.sanitize(fullName.trim());
        const cleanEmail = DOMPurify.sanitize(email.trim().toLowerCase());

        if (!cleanName || !cleanEmail || !password) {
            addToast('error', 'Preencha todos os campos.');
            setLoading(false);
            return;
        }

        if (password.length < 6) {
            addToast('error', 'A senha deve ter no mínimo 6 caracteres.');
            setLoading(false);
            return;
        }

        if (password !== confirmPassword) {
            addToast('error', 'As senhas não coincidem.');
            setLoading(false);
            return;
        }

        const supabase = createClient();
        const { error } = await supabase.auth.signUp({
            email: cleanEmail,
            password,
            options: {
                data: {
                    full_name: cleanName,
                },
            },
        });

        if (error) {
            addToast('error', error.message || 'Erro ao criar conta.');
            setLoading(false);
            return;
        }

        addToast('success', 'Conta criada com sucesso!');
        router.push('/dashboard');
        router.refresh();
    };

    return (
        <div className="glass-card rounded-2xl p-8 shadow-2xl shadow-indigo-500/10">
            {/* Logo */}
            <div className="text-center mb-8">
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl gradient-border mb-4">
                    <div className="w-[52px] h-[52px] rounded-[14px] bg-zinc-50 dark:bg-zinc-900 flex items-center justify-center">
                        <svg className="w-7 h-7 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                    </div>
                </div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-500 to-purple-600 bg-clip-text text-transparent">
                    NovaPay
                </h1>
                <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                    Crie sua conta gratuita
                </p>
            </div>

            <form onSubmit={handleRegister} className="space-y-4">
                <div>
                    <label htmlFor="fullName" className="block text-sm font-medium text-zinc-600 dark:text-zinc-400 mb-1.5">
                        Nome completo
                    </label>
                    <input
                        id="fullName"
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="João Silva"
                        required
                        className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-700 
              bg-white dark:bg-zinc-800/50 text-zinc-900 dark:text-zinc-100
              placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 
              focus:border-indigo-500 transition-all duration-200"
                    />
                </div>

                <div>
                    <label htmlFor="email" className="block text-sm font-medium text-zinc-600 dark:text-zinc-400 mb-1.5">
                        E-mail
                    </label>
                    <input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="seu@email.com"
                        required
                        className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-700 
              bg-white dark:bg-zinc-800/50 text-zinc-900 dark:text-zinc-100
              placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 
              focus:border-indigo-500 transition-all duration-200"
                    />
                </div>

                <div>
                    <label htmlFor="password" className="block text-sm font-medium text-zinc-600 dark:text-zinc-400 mb-1.5">
                        Senha
                    </label>
                    <input
                        id="password"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        required
                        minLength={6}
                        className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-700 
              bg-white dark:bg-zinc-800/50 text-zinc-900 dark:text-zinc-100
              placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 
              focus:border-indigo-500 transition-all duration-200"
                    />
                </div>

                <div>
                    <label htmlFor="confirmPassword" className="block text-sm font-medium text-zinc-600 dark:text-zinc-400 mb-1.5">
                        Confirmar senha
                    </label>
                    <input
                        id="confirmPassword"
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="••••••••"
                        required
                        minLength={6}
                        className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-700 
              bg-white dark:bg-zinc-800/50 text-zinc-900 dark:text-zinc-100
              placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 
              focus:border-indigo-500 transition-all duration-200"
                    />
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 px-4 rounded-xl text-white font-semibold text-sm
            bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700
            focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:ring-offset-2 
            dark:focus:ring-offset-zinc-900 disabled:opacity-50 disabled:cursor-not-allowed
            transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98]
            shadow-lg shadow-indigo-500/30"
                >
                    {loading ? (
                        <span className="flex items-center justify-center gap-2">
                            <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" className="opacity-25" />
                                <path fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" className="opacity-75" />
                            </svg>
                            Criando conta...
                        </span>
                    ) : (
                        'Criar conta'
                    )}
                </button>
            </form>

            <p className="text-center text-sm text-zinc-500 dark:text-zinc-400 mt-6">
                Já tem uma conta?{' '}
                <Link
                    href="/login"
                    className="text-indigo-500 hover:text-indigo-600 font-medium transition-colors"
                >
                    Entrar
                </Link>
            </p>
        </div>
    );
}
