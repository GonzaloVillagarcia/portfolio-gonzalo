import { AnimatePresence, animate, motion, useInView, useMotionValue, useMotionValueEvent, useReducedMotion } from 'framer-motion';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Avatar, Car } from './OrderParts';
import { FOAM, FONT, PHASES, ROUTE, STEP_ICONS, type Scene } from './orderPhases';

const OUT = [0.16, 1, 0.3, 1] as const;

function Waiting({ still }: { still: boolean }) {
    return (
        <g transform="translate(320 230)">
            {!still && [0, 1, 2].map((i) => (
                <motion.circle key={i} r={34} fill="none" stroke="#eab308" strokeWidth={2} initial={{ scale: 1, opacity: 0 }} animate={{ scale: 4.6, opacity: [0, 0.7, 0] }} transition={{ duration: 2.4, delay: i * 0.7, repeat: Infinity, ease: 'easeOut' }} />
            ))}
            <motion.g initial={{ scale: 0.6 }} animate={{ scale: 1.5 }} transition={{ duration: 0.6, ease: OUT }}><Avatar /></motion.g>
        </g>
    );
}

function Route() {
    const path = useRef<SVGPathElement>(null);
    const pin = useRef<SVGGElement>(null);
    const p = useMotionValue(0);
    const place = (v: number) => {
        if (!path.current || !pin.current) return;
        const pt = path.current.getPointAtLength(path.current.getTotalLength() * v);
        pin.current.setAttribute('transform', `translate(${pt.x} ${pt.y})`);
    };
    useMotionValueEvent(p, 'change', place);
    useEffect(() => {
        place(0);
        const c = animate(p, 1, { duration: 2.6, delay: 0.25, ease: [0.65, 0, 0.35, 1] });
        return () => c.stop();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    return (
        <g>
            <path d={ROUTE} fill="none" stroke="#1e293b" strokeWidth={12} strokeLinecap="round" />
            <motion.path ref={path} d={ROUTE} fill="none" stroke="#3b82f6" strokeWidth={12} strokeLinecap="round" style={{ pathLength: p }} />
            <g transform="translate(550 110)">
                <motion.circle r={26} fill="#3b82f6" initial={{ scale: 1, opacity: 0 }} animate={{ scale: [1, 2.4], opacity: [0.6, 0] }} transition={{ duration: 0.8, delay: 2.6, ease: 'easeOut' }} />
                <circle r="22" fill="#ffffff" />
                <path d="M-10 1 L0 -9 L10 1 M-7 -1 V9 H7 V-1" fill="none" stroke="#2563eb" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            </g>
            <g ref={pin}><Avatar /></g>
        </g>
    );
}

function Pin({ still }: { still: boolean }) {
    return (
        <g>
            {['4', '8', '2', '1'].map((d, i) => (
                <g key={i} transform={`translate(${140 + i * 120} 230)`}>
                    <motion.rect x={-48} y={-60} width={96} height={120} rx={26} fill="#0f172a" strokeWidth={3} initial={still ? false : { stroke: '#334155' }} animate={{ stroke: '#34d399' }} transition={{ delay: 1.75, duration: 0.25 }} />
                    <motion.text textAnchor="middle" y={22} fontFamily={FONT} fontWeight={900} fontSize={62} initial={still ? false : { opacity: 0, y: 24, fill: '#ffffff' }} animate={{ opacity: 1, y: 0, fill: '#34d399' }} transition={{ opacity: { delay: 0.35 + i * 0.28, duration: 0.2 }, y: { delay: 0.35 + i * 0.28, duration: 0.45, ease: OUT }, fill: { delay: 1.75, duration: 0.25 } }}>{d}</motion.text>
                </g>
            ))}
        </g>
    );
}

function Pay() {
    return (
        <g transform="translate(320 230)">
            <motion.text textAnchor="middle" y={-16} fill="#ffffff" fontFamily={FONT} fontWeight={900} fontSize={88} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: OUT }}>$25.000</motion.text>
            <motion.g initial={{ opacity: 0, y: 16, scale: 1 }} animate={{ opacity: 1, y: 0, scale: [1, 1, 0.95, 1] }} transition={{ opacity: { delay: 0.25, duration: 0.3 }, y: { delay: 0.25, duration: 0.45, ease: OUT }, scale: { delay: 1.1, duration: 0.45, times: [0, 0.2, 0.55, 1] } }}>
                <motion.rect x={-130} y={36} width={260} height={72} rx={36} initial={{ fill: '#2563eb' }} animate={{ fill: '#059669' }} transition={{ delay: 1.5, duration: 0.25 }} />
                <motion.text textAnchor="middle" y={81} fill="#ffffff" fontFamily={FONT} fontWeight={900} fontSize={24} letterSpacing={2.4} animate={{ opacity: 0 }} transition={{ delay: 1.52, duration: 0.12 }}>PAGAR</motion.text>
                <motion.path d="M-18 73 L-5 86 L20 59" fill="none" stroke="#ffffff" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 1 }} transition={{ delay: 1.6, duration: 0.35, ease: 'easeOut' }} />
            </motion.g>
        </g>
    );
}

function Wash() {
    return (
        <g transform="translate(320 250)">
            <motion.g initial={{ x: -520 }} animate={{ x: 0 }} transition={{ duration: 0.8, ease: OUT }}><Car /></motion.g>
            {FOAM.map(([x, y, r], i) => (
                <motion.circle key={i} cx={x} cy={y} r={r} fill="#eff6ff" initial={{ scale: 0 }} animate={{ scale: [0, 1.1, 1, 1.06, 0], y: [0, 0, 0, 0, 90], opacity: [1, 1, 1, 1, 0] }} transition={{ delay: 0.7 + i * 0.07, duration: 2.1, times: [0, 0.18, 0.28, 0.66, 1], ease: 'easeInOut' }} />
            ))}
            {[-130, -80, -30, 20, 70, 120].map((x, i) => (
                <motion.path key={x} d={`M${x} -190 v22`} stroke="#60a5fa" strokeWidth={6} strokeLinecap="round" initial={{ y: 0, opacity: 0 }} animate={{ y: 120, opacity: [0, 1, 0] }} transition={{ delay: 1.7 + (i % 3) * 0.12, duration: 0.5, repeat: 2, ease: 'easeIn' }} />
            ))}
        </g>
    );
}

function Done() {
    return (
        <g transform="translate(320 250)">
            <Car />
            {[[-168, -70, 0.15], [150, -96, 0.35], [0, -120, 0.55]].map(([x, y, d]) => (
                <g key={x} transform={`translate(${x} ${y})`}>
                    <motion.path d="M0 -22 C2 -6 6 -2 22 0 C6 2 2 6 0 22 C-2 6 -6 2 -22 0 C-6 -2 -2 -6 0 -22 Z" fill="#fbbf24" initial={{ scale: 0, rotate: -45 }} animate={{ scale: 1, rotate: 0 }} transition={{ delay: d, duration: 0.6, ease: OUT }} />
                </g>
            ))}
        </g>
    );
}

export default function OrderFilm() {
    const reduce = useReducedMotion() ?? false;
    const root = useRef<HTMLDivElement>(null);
    const inView = useInView(root, { amount: 0.3 });
    const [i, setI] = useState(0);
    const [playing, setPlaying] = useState(true);
    const run = playing && inView && !reduce;
    // Con movimiento reducido no avanza sola: queda la escena final, quieta
    const index = reduce ? PHASES.length - 1 : i;
    const phase = PHASES[index];

    useEffect(() => {
        if (!run) return;
        const t = setTimeout(() => setI((n) => (n + 1) % PHASES.length), phase.ms);
        return () => clearTimeout(t);
    }, [run, i, phase.ms]);

    const scenes: Record<Scene, ReactNode> = { espera: <Waiting still={!run} />, ruta: <Route />, pin: <Pin still={false} />, pago: <Pay />, lavado: <Wash />, listo: <Done /> };

    return (
        <div ref={root} role="group" aria-label="Animación de un pedido completo: espera, viaje, PIN, pago, lavado y final" className="rounded-3xl overflow-hidden border border-white/10 grid grid-cols-1 min-[700px]:grid-cols-[1.5fr_1fr]" style={{ fontFamily: FONT }}>
            <div className="relative bg-[#050814] aspect-[640/460] min-[700px]:aspect-auto min-[700px]:min-h-[380px] lg:min-h-[500px]">
                <AnimatePresence mode="popLayout" initial={false}>
                    <motion.svg key={phase.scene} viewBox="0 0 640 460" aria-hidden className="absolute inset-0 w-full h-full" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: phase.scene === 'listo' ? 0 : 0.28 }}>
                        {scenes[phase.scene]}
                    </motion.svg>
                </AnimatePresence>
                {!reduce && (
                    <button type="button" onClick={() => setPlaying((v) => !v)} aria-label={playing ? 'Pausar la animación' : 'Reproducir la animación'} className="absolute left-4 bottom-4 w-11 h-11 rounded-full bg-white/10 text-white grid place-items-center transition-[background-color,transform] duration-150 hover:bg-white/20 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
                        <svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden>{playing ? <path d="M4 3h3v10H4zM9 3h3v10H9z" /> : <path d="M5 3l8 5-8 5z" />}</svg>
                    </button>
                )}
            </div>
            <div className="bg-[#f8fafc] text-[#0f172a] p-6 lg:p-10 flex flex-col justify-center gap-8">
                <div className="min-h-[7.5rem]">
                    <motion.span aria-hidden className="block w-12 h-1.5 rounded-full mb-6" animate={{ backgroundColor: phase.color }} transition={{ duration: 0.3 }} />
                    <AnimatePresence mode="wait" initial={false}>
                        <motion.div key={phase.title} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.22, ease: OUT }}>
                            <p className="text-2xl lg:text-[2rem] leading-tight tracking-tight">{phase.title}</p>
                            <p className="mt-3 text-sm lg:text-base text-[#64748b] leading-relaxed">{phase.text}</p>
                        </motion.div>
                    </AnimatePresence>
                </div>
                <div className="relative flex justify-between" aria-hidden>
                    <span className="absolute top-1/2 left-4 right-4 h-0.5 -translate-y-1/2 bg-[#e2e8f0]" />
                    <motion.span className="absolute top-1/2 left-4 right-4 h-0.5 -mt-px bg-[#10b981] origin-left" initial={false} animate={{ scaleX: Math.min(phase.done, 5) / 5 }} transition={{ duration: 0.6, ease: OUT }} />
                    {STEP_ICONS.map((icon, n) => {
                        const state = n < phase.done ? 'done' : n === phase.done ? 'current' : 'next';
                        const look = { done: { backgroundColor: '#ecfdf5', borderColor: '#059669', color: '#047857', scale: 1 }, current: { backgroundColor: '#eff6ff', borderColor: '#2563eb', color: '#2563eb', scale: 1.12 }, next: { backgroundColor: '#ffffff', borderColor: '#e2e8f0', color: '#cbd5e1', scale: 1 } }[state];
                        return (
                            <motion.span key={icon} initial={false} animate={look} transition={{ duration: 0.3, ease: OUT }} className="relative w-9 h-9 lg:w-10 lg:h-10 rounded-full border-2 grid place-items-center">
                                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth={state === 'done' ? 3 : 2} strokeLinecap="round" strokeLinejoin="round"><use href={`#i-${state === 'done' ? 'check' : icon}`} /></svg>
                            </motion.span>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
