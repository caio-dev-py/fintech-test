'use client';

import { useEffect } from 'react';
import { useThemeStore } from '@/stores/useThemeStore';

export default function ThemeInitializer() {
    const { setTheme } = useThemeStore();

    useEffect(() => {
        const saved = localStorage.getItem('theme');
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        const shouldDark = saved ? saved === 'dark' : prefersDark;
        setTheme(shouldDark);
    }, [setTheme]);

    return null;
}
