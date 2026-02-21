'use client';

import { create } from 'zustand';

export interface Toast {
    id: string;
    type: 'success' | 'error' | 'info';
    message: string;
}

interface ToastState {
    toasts: Toast[];
    addToast: (type: Toast['type'], message: string) => void;
    removeToast: (id: string) => void;
}

export const useToastStore = create<ToastState>((set: (fn: (state: ToastState) => Partial<ToastState>) => void) => ({
    toasts: [],
    addToast: (type: Toast['type'], message: string) => {
        const id = crypto.randomUUID();
        set((state: ToastState) => ({
            toasts: [...state.toasts, { id, type, message }],
        }));
        setTimeout(() => {
            set((state: ToastState) => ({
                toasts: state.toasts.filter((t: Toast) => t.id !== id),
            }));
        }, 4000);
    },
    removeToast: (id: string) =>
        set((state: ToastState) => ({
            toasts: state.toasts.filter((t: Toast) => t.id !== id),
        })),
}));
