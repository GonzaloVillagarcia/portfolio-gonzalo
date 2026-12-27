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

// Ir a otra parte de la página deslizándose despacio: arranca y frena suave, y tarda más cuanto más lejos queda.
// Si la persona mueve la página mientras tanto, se detiene y le deja el control.
let stopGlide = () => {};
export function goToSection(id: string) {
    const el = document.getElementById(id);
    if (!el) return;
    stopGlide();
    const arrive = () => el.scrollIntoView({ behavior: 'instant' });
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { arrive(); return; }

    const from = window.scrollY;
    const margin = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
    // Se recalcula en cada cuadro por si algo termina de cargar en el camino
    const target = () => Math.min(el.getBoundingClientRect().top + window.scrollY - margin, document.documentElement.scrollHeight - window.innerHeight);
    const screens = Math.abs(target() - from) / window.innerHeight;
    if (screens < 0.01) return;

    const events = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const;
    const glide = animate(0, 1, {
        duration: Math.min(4, 1.4 + screens * 0.32),
        ease: [0.4, 0, 0.5, 1],
        onUpdate: (v) => { if (el.isConnected) window.scrollTo({ top: from + (target() - from) * v, behavior: 'instant' }); else stopGlide(); },
        onComplete: () => { stopGlide(); arrive(); },
    });
    stopGlide = () => {
        stopGlide = () => {};
        glide.stop();
        events.forEach((e) => window.removeEventListener(e, stop));
    };
    const stop = () => stopGlide();
    events.forEach((e) => window.addEventListener(e, stop, { passive: true }));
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
