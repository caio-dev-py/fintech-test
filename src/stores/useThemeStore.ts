'use client';

import { create } from 'zustand';

interface ThemeState {
    isDark: boolean;
    toggleTheme: () => void;
    setTheme: (dark: boolean) => void;
}

export const useThemeStore = create<ThemeState>((set: (fn: (state: ThemeState) => Partial<ThemeState>) => void) => ({
    isDark: false,
    toggleTheme: () =>
        set((state: ThemeState) => {
            const newDark = !state.isDark;
            if (typeof window !== 'undefined') {
                localStorage.setItem('theme', newDark ? 'dark' : 'light');
                document.documentElement.classList.toggle('dark', newDark);
            }
            return { isDark: newDark };
        }),
    setTheme: (dark: boolean) => {
        if (typeof window !== 'undefined') {
            localStorage.setItem('theme', dark ? 'dark' : 'light');
            document.documentElement.classList.toggle('dark', dark);
        }
        set(() => ({ isDark: dark }));
    },
}));
