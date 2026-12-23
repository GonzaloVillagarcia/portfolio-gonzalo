import { cubicBezier, motion, useTransform, type MotionValue } from 'framer-motion';
import { FOAM, FONT } from './orderPhases';

export const Car = () => (
    <g>
        <path d="M-150 34 C-150 6 -132 -2 -104 -6 L-62 -48 C-54 -56 -44 -60 -32 -60 H34 C48 -60 58 -56 67 -47 L106 -8 C136 -4 152 6 152 30 V44 C152 52 147 56 140 56 H-138 C-146 56 -150 52 -150 44 Z" fill="#2563eb" />
        <path d="M-78 -8 L-46 -40 C-42 -44 -38 -45 -32 -45 H-4 V-8 Z M10 -45 H32 C40 -45 46 -43 51 -38 L82 -8 H10 Z" fill="#050814" />
        <circle cx="-86" cy="56" r="28" fill="#0f172a" stroke="#050814" strokeWidth="8" /><circle cx="-86" cy="56" r="10" fill="#94a3b8" />
        <circle cx="90" cy="56" r="28" fill="#0f172a" stroke="#050814" strokeWidth="8" /><circle cx="90" cy="56" r="10" fill="#94a3b8" />
        <rect x="134" y="14" width="16" height="10" rx="5" fill="#fde68a" />
    </g>
);
export const Avatar = () => (
    <g>
        <circle r="30" fill="#0f766e" stroke="#ffffff" strokeWidth="4" />
        <text textAnchor="middle" y="9" fill="#ffffff" fontFamily={FONT} fontWeight={700} fontSize={26}>T</text>
    </g>
);

// Hidrolavadora: manguera, pistola y chorro en abanico. El chorro pega 60 px a la izquierda del origen.
const JET = [[-98, -46], [-80, -38], [-62, -31], [-44, -25], [-26, -20]];
const PressureWasher = ({ dash, jet }: { dash: MotionValue<number>; jet: MotionValue<number> }) => (
    <g strokeLinecap="round" fill="none">
        <motion.g style={{ opacity: jet }}>
            <path d="M0 -125 L-104 -46 L-20 -16 Z" fill="#60a5fa" opacity={0.28} />
            {JET.map(([x, y]) => <motion.path key={x} d={`M0 -125 L${x} ${y}`} stroke="#bfdbfe" strokeWidth={4} strokeDasharray="16 10" style={{ strokeDashoffset: dash }} />)}
            {[[-116, -62, 6], [-104, -34, 9], [-84, -22, 7], [-62, -14, 10], [-38, -6, 7], [-14, -8, 9], [-4, -30, 5]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} fill="#dbeafe" opacity={0.85} />)}
        </motion.g>
        <path d="M98 -184 C132 -160 150 -104 220 -112 S 380 -140 620 -130" stroke="#475569" strokeWidth={8} />
        <path d="M2 -128 L50 -190" stroke="#cbd5e1" strokeWidth={8} />
        <path d="M2 -128 L8 -136" stroke="#f59e0b" strokeWidth={14} />
        <path d="M68 -210 L98 -184" stroke="#94a3b8" strokeWidth={15} />
        <path d="M50 -190 L74 -221" stroke="#f59e0b" strokeWidth={22} />
    </g>
);

// Lavado completo según t (0 a 1): entra el auto, crece la espuma y el chorro la barre de derecha a izquierda.
// Lo usan OrderFilm (t avanza con el tiempo) y OrderStory (t avanza con el scroll).
type T = { t: MotionValue<number> };
const [FROM, TO] = [0.5, 0.92];
const easeOut = cubicBezier(0.16, 1, 0.3, 1);

function Bubble({ t, i, x, y, r }: T & { i: number; x: number; y: number; r: number }) {
    const hit = FROM + ((TO - FROM) * (130 - x)) / 250;
    const grow = useTransform(t, [0.26 + i * 0.012, 0.36 + i * 0.012], [0, r]);
    const slide = useTransform(t, [hit, hit + 0.07], [0, 60]);
    const opacity = useTransform(t, [hit, hit + 0.07], [1, 0]);
    return <motion.g style={{ y: slide, opacity }}><motion.circle cx={x} cy={y} r={grow} fill="#eff6ff" /></motion.g>;
}

export function WashScene({ t }: T) {
    const car = useTransform(t, [0, 0.26], [-560, 0], { ease: easeOut });
    const x = useTransform(t, [FROM, TO], [190, -60]);
    const opacity = useTransform(t, [0.42, 0.47, 0.95, 1], [0, 1, 1, 0]);
    const jet = useTransform(t, [0.48, 0.5, 0.93, 0.95], [0, 1, 1, 0]);
    const dash = useTransform(t, [0.48, 0.95], [0, -520]);
    return (
        <>
            <motion.g style={{ x: car }}><Car /></motion.g>
            {FOAM.map(([bx, by, r], i) => <Bubble key={i} t={t} i={i} x={bx} y={by} r={r} />)}
            <motion.g style={{ x, opacity }}><PressureWasher dash={dash} jet={jet} /></motion.g>
        </>
    );
}
