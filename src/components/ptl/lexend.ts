import { useEffect } from 'react';

// Lexend, la letra de Pedí Tu Lavado: se pide solo en las páginas que la usan.
export function useLexend() {
    useEffect(() => {
        const id = 'font-lexend';
        if (document.getElementById(id)) return;
        const link = document.createElement('link');
        link.id = id;
        link.rel = 'stylesheet';
        link.href = 'https://fonts.googleapis.com/css2?family=Lexend:wght@300;400;500;600;700;900&display=swap';
        document.head.appendChild(link);
    }, []);
}
