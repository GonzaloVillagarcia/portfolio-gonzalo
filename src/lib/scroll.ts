import { animate, useReducedMotion, useSpring, type MotionValue } from 'framer-motion';
import { useEffect, useSyncExternalStore, type RefObject } from 'react';

// Avance (0 a 1) de una escena fija: `track` es el recorrido alto y `pin` lo que queda quieto.
// Se mide con proporciones para que funcione igual con el zoom de pantallas grandes (index.css).
export function usePinProgress(track: RefObject<HTMLElement | null>, pin: RefObject<HTMLElement | null>): MotionValue<number> {
    // Sigue al scroll con inercia: un giro fuerte de la rueda no hace pasar la escena de golpe
    const smooth = useSpring(0, { stiffness: 26, damping: 11, restDelta: 0.0005 });
    useEffect(() => {
        let last: number | null = null;
        const update = () => {
            if (!track.current || !pin.current) return;
            const t = track.current.getBoundingClientRect();
            const distance = t.height - pin.current.getBoundingClientRect().height;
            const v = distance > 1 ? Math.min(1, Math.max(0, -t.top / distance)) : 0;
            // Al abrir la página o saltar a otra parte, la escena aparece ya en su cuadro
            const jump = last === null || Math.abs(window.scrollY - last) > window.innerHeight;
            last = window.scrollY;
            if (jump) smooth.jump(v); else smooth.set(v);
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
    }, [track, pin, smooth]);
    return smooth;
}

// Lleva la página al punto `p` de una escena (para que el teclado nunca enfoque algo tapado)
export function scrollToProgress(track: HTMLElement, pin: HTMLElement, p: number) {
    const t = track.getBoundingClientRect();
    window.scrollTo({ top: window.scrollY + t.top + (t.height - pin.getBoundingClientRect().height) * p, behavior: 'instant' });
}

// Ir a otra parte de la página: se funde a oscuro, cambia de lugar y vuelve a aparecer,
// en vez de pasar volando por todo lo que hay en el medio
let traveling = false;
export async function goToSection(id: string) {
    const el = document.getElementById(id);
    if (!el || traveling) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { el.scrollIntoView({ behavior: 'instant' }); return; }
    traveling = true;
    const veil = document.createElement('div');
    veil.setAttribute('aria-hidden', 'true');
    veil.style.cssText = 'position:fixed;inset:0;z-index:30;background:#0a0a0a;opacity:0';
    document.body.append(veil);
    try {
        await animate(veil, { opacity: 1 }, { duration: 0.45, ease: 'easeInOut' });
        document.getElementById(id)?.scrollIntoView({ behavior: 'instant' });
        await animate(veil, { opacity: 0 }, { duration: 0.8, ease: 'easeInOut', delay: 0.1 });
    } finally {
        veil.remove();
        traveling = false;
    }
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
