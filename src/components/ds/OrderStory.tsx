import { motion, useMotionValueEvent, useReducedMotion, useTransform, type MotionValue } from 'framer-motion';
import { useRef } from 'react';
import { usePinProgress } from '../../lib/scroll';
import OrderFilm from './OrderFilm';
import { Avatar, Car } from './OrderParts';
import { FOAM, FONT, PHASES, ROUTE } from './orderPhases';
import sprite from './ds-sprite.html?raw';

// El mismo pedido de OrderFilm, pero cada cuadro depende del scroll: avanza y retrocede con la rueda.
type P = { p: MotionValue<number> };
const N = PHASES.length;
// Tramo local (0 a 1) dentro de la escena n
const at = (n: number, from: number, to: number) => [(n + from) / N, (n + to) / N];

function Ring({ p, i }: P & { i: number }) {
    const range = at(0, -0.1 + i * 0.22, 0.45 + i * 0.22);
    const r = useTransform(p, range, [46, 190]);
    const opacity = useTransform(p, range, [0.8, 0]);
    return <motion.circle r={r} fill="none" stroke="#eab308" strokeWidth={2} style={{ opacity }} />;
}
function Waiting({ p }: P) {
    const opacity = useTransform(p, at(0, 0.88, 1), [1, 0]);
    return <motion.g style={{ opacity }}><g transform="translate(320 230)">{[0, 1, 2].map((i) => <Ring key={i} p={p} i={i} />)}<g transform="scale(1.5)"><Avatar /></g></g></motion.g>;
}

function Route({ p }: P) {
    const path = useRef<SVGPathElement>(null);
    const pin = useRef<SVGGElement>(null);
    const opacity = useTransform(p, [...at(1, -0.1, 0.04), ...at(1, 0.92, 1)], [0, 1, 1, 0]);
    const travel = useTransform(p, at(1, 0.08, 0.86), [0, 1]);
    useMotionValueEvent(travel, 'change', (v) => {
        if (!path.current || !pin.current) return;
        const pt = path.current.getPointAtLength(path.current.getTotalLength() * v);
        pin.current.setAttribute('transform', `translate(${pt.x} ${pt.y})`);
    });
    return (
        <motion.g style={{ opacity }}>
            <path d={ROUTE} fill="none" stroke="#1e293b" strokeWidth={12} strokeLinecap="round" />
            <motion.path ref={path} d={ROUTE} fill="none" stroke="#3b82f6" strokeWidth={12} strokeLinecap="round" style={{ pathLength: travel }} />
            <g transform="translate(550 110)">
                <circle r="22" fill="#ffffff" />
                <path d="M-10 1 L0 -9 L10 1 M-7 -1 V9 H7 V-1" fill="none" stroke="#2563eb" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            </g>
            <g ref={pin} transform="translate(90 350)"><Avatar /></g>
        </motion.g>
    );
}

function Digit({ p, i, d }: P & { i: number; d: string }) {
    const range = at(2, 0.1 + i * 0.12, 0.22 + i * 0.12);
    const opacity = useTransform(p, range, [0, 1]);
    const y = useTransform(p, range, [28, 0]);
    const color = useTransform(p, at(2, 0.64, 0.72), ['#ffffff', '#34d399']);
    const stroke = useTransform(p, at(2, 0.64, 0.72), ['#334155', '#34d399']);
    return (
        <g transform={`translate(${140 + i * 120} 230)`}>
            <motion.rect x={-48} y={-60} width={96} height={120} rx={26} fill="#0f172a" strokeWidth={3} style={{ stroke }} />
            <motion.g style={{ opacity, y }}><motion.text textAnchor="middle" y={22} fontFamily={FONT} fontWeight={900} fontSize={62} style={{ fill: color }}>{d}</motion.text></motion.g>
        </g>
    );
}
function Pin({ p }: P) {
    const opacity = useTransform(p, [...at(2, 0, 0.08), ...at(2, 0.92, 1)], [0, 1, 1, 0]);
    return <motion.g style={{ opacity }}>{['4', '8', '2', '1'].map((d, i) => <Digit key={i} p={p} i={i} d={d} />)}</motion.g>;
}

function Pay({ p }: P) {
    const opacity = useTransform(p, [...at(3, 0, 0.08), ...at(3, 0.9, 1)], [0, 1, 1, 0]);
    const y = useTransform(p, at(3, 0, 0.25), [30, 0]);
    const fill = useTransform(p, at(3, 0.5, 0.58), ['#2563eb', '#059669']);
    const label = useTransform(p, at(3, 0.5, 0.55), [1, 0]);
    const check = useTransform(p, at(3, 0.55, 0.72), [0, 1]);
    const checkOn = useTransform(p, at(3, 0.55, 0.57), [0, 1]);
    return (
        <motion.g style={{ opacity }}>
            <g transform="translate(320 230)">
                <motion.g style={{ y }}><text textAnchor="middle" y={-16} fill="#ffffff" fontFamily={FONT} fontWeight={900} fontSize={88}>$25.000</text></motion.g>
                <motion.rect x={-130} y={36} width={260} height={72} rx={36} style={{ fill }} />
                <motion.text textAnchor="middle" y={81} fill="#ffffff" fontFamily={FONT} fontWeight={900} fontSize={24} letterSpacing={2.4} style={{ opacity: label }}>PAGAR</motion.text>
                <motion.path d="M-18 73 L-5 86 L20 59" fill="none" stroke="#ffffff" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" style={{ pathLength: check, opacity: checkOn }} />
            </g>
        </motion.g>
    );
}

function Bubble({ p, i, x, y, r }: P & { i: number; x: number; y: number; r: number }) {
    const grow = useTransform(p, at(4, 0.3 + i * 0.02, 0.42 + i * 0.02), [0, r]);
    const slide = useTransform(p, at(4, 0.72 + i * 0.01, 0.92 + i * 0.01), [0, 96]);
    const opacity = useTransform(p, at(4, 0.78 + i * 0.01, 0.92 + i * 0.01), [1, 0]);
    return <motion.g style={{ y: slide, opacity }}><motion.circle cx={x} cy={y} r={grow} fill="#eff6ff" /></motion.g>;
}
function Drop({ p, x, i }: P & { x: number; i: number }) {
    const from = 0.62 + (i % 3) * 0.05;
    const y = useTransform(p, at(4, from, from + 0.2), [0, 130]);
    const opacity = useTransform(p, [...at(4, from, from + 0.04), ...at(4, from + 0.14, from + 0.2)], [0, 1, 1, 0]);
    return <motion.g style={{ y, opacity }}><path d={`M${x} -190 v22`} stroke="#60a5fa" strokeWidth={6} strokeLinecap="round" /></motion.g>;
}
function Star({ p, x, y, i }: P & { x: number; y: number; i: number }) {
    const range = at(5, 0.05 + i * 0.12, 0.3 + i * 0.12);
    const scale = useTransform(p, range, [0, 1]);
    const rotate = useTransform(p, range, [-60, 0]);
    return <g transform={`translate(${x} ${y})`}><motion.path d="M0 -22 C2 -6 6 -2 22 0 C6 2 2 6 0 22 C-2 6 -6 2 -22 0 C-6 -2 -2 -6 0 -22 Z" fill="#fbbf24" style={{ scale, rotate }} /></g>;
}
function Wash({ p }: P) {
    const x = useTransform(p, at(4, -0.02, 0.28), [-560, 0]);
    return (
        <g transform="translate(320 250)">
            <motion.g style={{ x }}><Car /></motion.g>
            {FOAM.map(([bx, by, r], i) => <Bubble key={i} p={p} i={i} x={bx} y={by} r={r} />)}
            {[-130, -80, -30, 20, 70, 120].map((dx, i) => <Drop key={dx} p={p} x={dx} i={i} />)}
            {[[-168, -70], [150, -96], [0, -120]].map(([sx, sy], i) => <Star key={sx} p={p} x={sx} y={sy} i={i} />)}
        </g>
    );
}

// Títulos con el tramo que ocupa cada uno (dos escenas seguidas pueden compartir título)
const TEXTS = PHASES.flatMap((f, i) => (f.title === PHASES[i - 1]?.title ? [] : [{ title: f.title, text: f.text, from: i, to: i + PHASES.filter((g) => g.title === f.title).length }]));
const COLOR_STOPS = PHASES.flatMap((_, i) => at(i, i ? 0.05 : 0, 0.95));

function Caption({ p, title, text, from, to }: P & { title: string; text: string; from: number; to: number }) {
    const stops = [...at(from, 0, 0.08), ...at(to - 1, 0.92, 1)];
    const first = from === 0;
    const last = to === N;
    const opacity = useTransform(p, stops, [first ? 1 : 0, 1, 1, last ? 1 : 0]);
    const y = useTransform(p, stops, [first ? 0 : 20, 0, 0, last ? 0 : -20]);
    return (
        <motion.div style={{ opacity, y }} className="[grid-area:1/1]">
            <p className="text-3xl lg:text-5xl leading-[1.1] tracking-tight text-neutral-50">{title}</p>
            <p className="mt-4 text-base lg:text-lg text-neutral-400 leading-relaxed">{text}</p>
        </motion.div>
    );
}

function Story() {
    const track = useRef<HTMLElement>(null);
    const pin = useRef<HTMLDivElement>(null);
    const p = usePinProgress(track, pin);
    const color = useTransform(p, COLOR_STOPS, PHASES.flatMap((f) => [f.color, f.color]));
    return (
        <section ref={track} aria-label="Un pedido de principio a fin" className="relative w-full max-w-7xl mb-24 md:mb-40" style={{ height: 'calc(var(--svh) * 5)' }}>
            <ol className="sr-only">{TEXTS.map((f) => <li key={f.title}>{f.title}. {f.text}</li>)}</ol>
            <div ref={pin} aria-hidden className="sticky top-0 pt-36 pb-8 flex flex-col justify-center lg:grid lg:grid-cols-[1.4fr_1fr] lg:items-center gap-6 lg:gap-16" style={{ height: 'var(--svh)' }}>
                <svg viewBox="0 0 640 460" className="w-full min-h-0 max-h-[52vh] lg:max-h-none">
                    <Waiting p={p} /><Route p={p} /><Pin p={p} /><Pay p={p} /><Wash p={p} />
                </svg>
                <div style={{ fontFamily: FONT }}>
                    <div className="grid items-end">
                        {TEXTS.map((t) => <Caption key={t.title} p={p} {...t} />)}
                    </div>
                    <div className="mt-8 lg:mt-12 h-1 rounded-full bg-neutral-800 overflow-hidden">
                        <motion.div className="h-full origin-left" style={{ scaleX: p, backgroundColor: color }} />
                    </div>
                </div>
            </div>
        </section>
    );
}

export default function OrderStory() {
    // Con movimiento reducido se muestra la versión quieta
    return useReducedMotion() ? <div className="w-full max-w-7xl mb-24 md:mb-40"><div hidden dangerouslySetInnerHTML={{ __html: sprite }} /><OrderFilm /></div> : <Story />;
}
