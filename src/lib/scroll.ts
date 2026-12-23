import { useMotionValue, useReducedMotion, type MotionValue } from 'framer-motion';
import { useEffect, useSyncExternalStore, type RefObject } from 'react';

// Avance (0 a 1) de una escena fija: `track` es el recorrido alto y `pin` lo que queda quieto.
// Se mide con proporciones para que funcione igual con el zoom de pantallas grandes (index.css).
export function usePinProgress(track: RefObject<HTMLElement | null>, pin: RefObject<HTMLElement | null>): MotionValue<number> {
    const raw = useMotionValue(0);
    useEffect(() => {
        const update = () => {
            if (!track.current || !pin.current) return;
            const t = track.current.getBoundingClientRect();
            const distance = t.height - pin.current.getBoundingClientRect().height;
            raw.set(distance > 1 ? Math.min(1, Math.max(0, -t.top / distance)) : 0);
        };
        update();
        const ro = new ResizeObserver(update);
        if (track.current) ro.observe(track.current);
        window.addEventListener('scroll', update, { passive: true });
        window.addEventListener('resize', update);
        return () => {
            ro.disconnect();
            window.removeEventListener('scroll', update);
            window.removeEventListener('resize', update);
        };
    }, [track, pin, raw]);
    // Sin suavizado propio: el cuadro siempre coincide con el scroll, también en equipos lentos
    return raw;
}

// Lleva la página al punto `p` de una escena (para que el teclado nunca enfoque algo tapado)
export function scrollToProgress(track: HTMLElement, pin: HTMLElement, p: number) {
    const t = track.getBoundingClientRect();
    window.scrollTo({ top: window.scrollY + t.top + (t.height - pin.getBoundingClientRect().height) * p, behavior: 'instant' });
}

function useMedia(query: string) {
    return useSyncExternalStore(
        (cb) => {
            const m = window.matchMedia(query);
            m.addEventListener('change', cb);
            return () => m.removeEventListener('change', cb);
        },
        () => window.matchMedia(query).matches,
    );
}

// Escenas fijas de escritorio: pantalla ancha, con alto suficiente y sin movimiento reducido
export function useDesktopScenes() {
    const wide = useMedia('(min-width: 1024px) and (min-height: 620px)');
    const reduce = useReducedMotion();
    return wide && !reduce;
}
