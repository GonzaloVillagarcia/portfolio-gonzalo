import { motion, useAnimationControls, useInView, useReducedMotion } from 'framer-motion';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import OrderFilm from './ds/OrderFilm';
import sprite from './ds/ds-sprite.html?raw';
import './ds/ds-embed.css';

// Pestaña "Design system" del caso Pedí tu lavado: versión corta y visual.
// Las piezas usan los estilos de ds-embed.css y el sprite de ds-sprite.html, generados con
// `node design-system/tools/export-portfolio.mjs`. La documentación completa vive en design-system/style-guide.html.

const LEXEND = "'Lexend', system-ui, sans-serif";

const COLORS = [
    { name: 'Marca', hex: '#2563eb', use: 'Acciones del cliente' },
    { name: 'Lavador', hex: '#db2777', use: 'Acciones del lavador' },
    { name: 'Certificado', hex: '#7c3aed', use: 'Curso y suscripciones' },
    { name: 'Éxito', hex: '#059669', use: 'Hecho y pagado' },
    { name: 'Calificación', hex: '#f59e0b', use: 'Estrellas y alertas', dark: true },
    { name: 'Fondo', hex: '#050814', use: 'Encabezado y navegación' },
];

const TYPE = [
    { sample: 'Lavadores en la zona', size: 32, weight: 400, tracking: '-0.02em' },
    { sample: 'Lavador en camino', size: 20, weight: 400, tracking: '-0.02em' },
    { sample: 'Elegí dónde va a estar el auto', size: 16, weight: 400, tracking: '0' },
    { sample: 'UBICACIÓN DE LAVADO', size: 10, weight: 700, tracking: '0.2em' },
];

const ICONS = ['car', 'drops', 'map-pin', 'nav', 'cal', 'clock', 'shield', 'award', 'star', 'card', 'chat', 'camera', 'lock', 'user', 'history', 'leaf'];
// Los más usados en la app
const SPACES = [4, 8, 12, 16, 24, 32];
const RADII = [12, 16, 24, 32, 999];
const OUT = [0.16, 1, 0.3, 1] as const;

const STEPS = [
    ['Pedido', 'check', 'done'], ['Aceptado', 'check', 'done'], ['En camino', 'check', 'done'],
    ['PIN OTP', 'shield', 'current'], ['Pago', 'card', ''], ['Lavado', 'drops', ''],
];

const SCREENS = [
    { src: '/peditulavado/verificacion.jpg', alt: 'Pantalla del lavador para subir DNI, selfie y antecedentes', label: 'Verificación' },
    { src: '/peditulavado/pin-profesional.jpg', alt: 'Pantalla del lavador para validar el PIN del cliente', label: 'Validación del PIN' },
    { src: '/peditulavado/lavado-en-curso.jpg', alt: 'Pantalla del lavador con un lavado en curso', label: 'Lavado en curso' },
];

const Ic = ({ id, size = 16 }: { id: string; size?: number }) => (
    <svg className="ic" style={{ width: size, height: size }} aria-hidden><use href={`#i-${id}`} /></svg>
);

// Entrada al hacer scroll: sube 20 px y aparece, una sola vez
function Reveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
    const reduce = useReducedMotion();
    return (
        <motion.div className={className} initial={reduce ? false : { opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.45, delay, ease: OUT }}>
            {children}
        </motion.div>
    );
}

function Block({ title, children }: { title: string; children: ReactNode }) {
    return (
        <section className="mt-24 md:mt-32">
            <Reveal><h3 className="text-2xl md:text-4xl font-light tracking-tight text-neutral-200 mb-8 md:mb-12 max-w-2xl leading-snug">{title}</h3></Reveal>
            {children}
        </section>
    );
}

// Superficie de la app con una sola pieza en el centro
function Surface({ mode = 'claro', children }: { mode?: 'claro' | 'oscuro'; children: ReactNode }) {
    return (
        <div className="ds-embed" data-mode={mode} style={{ background: 'var(--bg)', color: 'var(--text-primary)', fontFamily: LEXEND }}>
            <div className="min-h-52 md:min-h-64 px-5 max-[374px]:px-3 py-10 xl:[zoom:1.2] xl:min-h-[13.5rem] flex flex-wrap items-center justify-center gap-4">{children}</div>
        </div>
    );
}

function Piece({ label, wide, children }: { label: string; wide?: boolean; children: ReactNode }) {
    return (
        <Reveal className={`min-w-0 ${wide ? 'md:col-span-2' : ''}`}>
            <figure>
                <div role="img" aria-label={label} className="rounded-3xl overflow-hidden border border-white/10">{children}</div>
                <figcaption className="mt-4 text-sm text-neutral-400">{label}</figcaption>
            </figure>
        </Reveal>
    );
}

// Microinteracción: se reproduce al entrar en pantalla y se repite al tocarla
function Motion({ label, detail, play, children }: { label: string; detail: string; play: () => void; children: ReactNode }) {
    const ref = useRef<HTMLButtonElement>(null);
    const inView = useInView(ref, { once: true, amount: 0.6 });
    useEffect(() => { if (inView) play(); }, [inView, play]);
    return (
        <Reveal className="min-w-0">
            <button ref={ref} type="button" onClick={play} aria-label={`Repetir animación: ${label}`} className="block w-full text-left rounded-3xl overflow-hidden border border-white/10 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neutral-200">{children}</button>
            <p className="mt-4 text-sm text-neutral-200">{label}</p>
            <p className="mt-1 text-sm text-neutral-400">{detail}</p>
        </Reveal>
    );
}

function PressDemo() {
    const c = useAnimationControls();
    const play = useCallback(() => { void c.start({ scale: [1, 0.95, 1], transition: { duration: 0.3, ease: 'easeOut' } }); }, [c]);
    return <Motion label="Tocar un botón" detail="Se achica a 95 %" play={play}><Surface><motion.span animate={c} className="btn md primary">Pedir lavado</motion.span></Surface></Motion>;
}
// Mismos keyframes que otp-shake en la app
function ShakeDemo() {
    const c = useAnimationControls();
    const reduce = useReducedMotion();
    const [error, setError] = useState(false);
    const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
    const play = useCallback(() => {
        clearTimeout(timer.current);
        setError(true);
        if (!reduce) void c.start({ x: [0, -8, 8, -5, 5, 0], transition: { duration: 0.45, ease: 'easeInOut' } });
        timer.current = setTimeout(() => setError(false), 1400);
    }, [c, reduce]);
    useEffect(() => () => clearTimeout(timer.current), []);
    return (
        <Motion label="PIN incorrecto" detail="Tiembla 450 ms" play={play}>
            <Surface><motion.div animate={c} className={`otp ${error ? 'error' : ''}`} style={{ gap: 6, padding: 12 }}>{['4', '8', '1', '2'].map((d, i) => <span key={i} style={{ width: 36 }}>{d}</span>)}</motion.div></Surface>
        </Motion>
    );
}
// Igual al interruptor de WasherDashboard.tsx: cambian el color y el brillo, nada se desliza
function OnlineDemo() {
    const [on, setOn] = useState(false);
    const play = useCallback(() => setOn((v) => !v), []);
    return (
        <Motion label="Ponerse Online" detail="El color y el brillo cambian en 300 ms" play={play}>
            <Surface>
                <span className="flex items-center h-11 px-3 rounded-[12px] border transition-all duration-300" style={{ borderColor: on ? 'rgba(217,70,239,.3)' : '#e2e8f0', backgroundColor: on ? 'rgba(217,70,239,.1)' : 'rgba(100,116,139,.1)' }}>
                    <span className="grid place-items-center w-8 h-8 rounded-[8px] mr-2 transition-all duration-300" style={{ backgroundColor: on ? '#d946ef' : '#e2e8f0', color: on ? '#ffffff' : '#64748b', boxShadow: on ? '0 0 15px rgba(217,70,239,.5)' : '0 0 0 rgba(217,70,239,0)' }}>
                        <span className="w-2.5 h-2.5 rounded-full bg-current" />
                    </span>
                    <span className="w-7 text-[11px] font-bold uppercase" style={{ color: on ? '#c026d3' : '#64748b' }}>{on ? 'ON' : 'OFF'}</span>
                </span>
            </Surface>
        </Motion>
    );
}

const WasherCard = () => (
    <div className="wcard certified">
        <div className="ribbon">Certificado</div>
        <div className="av"><div className="img" style={{ background: '#0d9488' }}>T</div><span className="dot" /></div>
        <div className="info">
            <div className="name"><b>Tomás R.</b><Ic id="shield" size={14} /></div>
            <div className="dist"><Ic id="map-pin" size={10} />A 2.4 km</div>
            <div className="course"><Ic id="award" size={12} />Hizo el curso</div>
        </div>
        <div className="side"><span className="rating"><Ic id="star" size={14} /><b>5.0</b></span></div>
    </div>
);

export default function PeditulavadoDesignSystem() {
    // Lexend: la tipografía de Pedí tu lavado
    useEffect(() => {
        const id = 'font-lexend';
        if (document.getElementById(id)) return;
        const link = document.createElement('link');
        link.id = id;
        link.rel = 'stylesheet';
        link.href = 'https://fonts.googleapis.com/css2?family=Lexend:wght@400;500;700;900&display=swap';
        document.head.appendChild(link);
    }, []);

    const reduce = useReducedMotion();

    return (
        <div id="design-system" className="max-w-6xl w-full pb-28 md:pb-40 relative z-10">
            <div aria-hidden dangerouslySetInnerHTML={{ __html: sprite }} />

            {/* Apertura */}
            <section>
                <h2 className="text-4xl md:text-5xl xl:text-6xl font-light tracking-tight text-neutral-100 leading-[1.08] max-w-4xl mb-10 md:mb-14">
                    Un mismo sistema para quien pide y para quien lava.
                </h2>
                <OrderFilm />
            </section>

            {/* Color */}
            <Block title="Seis colores, cada uno con su función.">
                <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 rounded-3xl overflow-hidden border border-white/10">
                    {COLORS.map((c, i) => (
                        <motion.li key={c.name} initial={reduce ? false : { clipPath: 'inset(100% 0 0 0)' }} whileInView={{ clipPath: 'inset(0% 0 0 0)' }} viewport={{ once: true }} transition={{ duration: 0.7, delay: i * 0.06, ease: OUT }} className="flex flex-col justify-end p-5 h-28 sm:h-40 lg:h-72" style={{ background: c.hex, color: c.dark ? '#0f172a' : '#ffffff' }}>
                            <span className="text-lg font-medium">{c.name}</span>
                            <span className="text-sm">{c.use}</span>
                            <span className="text-sm lg:mt-4 tabular-nums">{c.hex}</span>
                        </motion.li>
                    ))}
                </ul>
            </Block>

            {/* Tipografía */}
            <Block title="Una sola tipografía para toda la app.">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-end" style={{ fontFamily: LEXEND }}>
                    <p className="text-neutral-100 leading-none text-[clamp(5rem,14vw,10.5rem)]" style={{ letterSpacing: '-0.04em', marginLeft: '-0.05em' }} aria-label="Lexend">
                        {[...'Lexend'].map((l, i) => (
                            <span key={i} aria-hidden className="inline-block overflow-hidden pb-[0.05em]">
                                <motion.span className="inline-block" initial={reduce ? false : { y: '105%' }} whileInView={{ y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7, delay: i * 0.05, ease: OUT }}>{l}</motion.span>
                            </span>
                        ))}
                    </p>
                    <ul className="space-y-6">
                        {TYPE.map((t) => (
                            <li key={t.size} className="flex items-baseline justify-between gap-6">
                                <span className="text-neutral-100 min-w-0 leading-tight" style={{ fontSize: t.size, fontWeight: t.weight, letterSpacing: t.tracking }}>{t.sample}</span>
                                <span className="text-sm text-neutral-400 tabular-nums shrink-0">{t.size}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            </Block>

            {/* Componentes */}
            <Block title="Las piezas que sostienen un pedido.">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-12">
                    <Piece label="Tarjeta de lavador, en modo claro y oscuro" wide>
                        <div className="grid grid-cols-1 lg:grid-cols-2">
                            <Surface><WasherCard /></Surface>
                            <Surface mode="oscuro"><WasherCard /></Surface>
                        </div>
                    </Piece>
                    <Piece label="Botones: cliente, lavador, secundario y destructivo">
                        <Surface><span className="btn md primary">Pedir lavado</span><span className="btn md washer">Aceptar</span><span className="btn md secondary">Buscar otro</span><span className="btn md danger">Cancelar</span></Surface>
                    </Piece>
                    <Piece label="Estados del botón: mouse encima, presionado, foco, deshabilitado">
                        <Surface>{['is-hover', 'is-pressed', 'is-focus', 'is-disabled'].map((st) => <span key={st} className={`btn md primary ${st}`}>Pedir lavado</span>)}</Surface>
                    </Piece>
                    <Piece label="Campo de texto: con foco y con error">
                        <Surface><div className="w-full max-w-xs space-y-4"><div className="input focus">AB 123 CD</div><div className="input error">AB 12</div></div></Surface>
                    </Piece>
                    <Piece label="Medallas del lavador">
                        <Surface>
                            {[['gold', '🥇 Oro'], ['silver', '🥈 Plata'], ['bronze', '🥉 Bronce']].map(([level, text]) => (
                                <span key={level} className={`level ${level}`} style={{ fontSize: 14, padding: '6px 14px' }}>{text}</span>
                            ))}
                        </Surface>
                    </Piece>
                    <Piece label="Estados del pedido" wide>
                        <Surface>
                            <div className="steps max-[374px]:[&_.c]:!w-9 max-[374px]:[&_.c]:!h-9 max-[374px]:[&_span]:!text-[8px] max-[374px]:!gap-0.5" style={{ maxWidth: 640 }}>
                                {STEPS.map(([label, icon, state]) => (
                                    <div key={label} className={`step ${state}`}><span className="c"><Ic id={icon} size={18} /></span><span>{label}</span></div>
                                ))}
                            </div>
                        </Surface>
                    </Piece>
                    <Piece label="Ubicación de lavado">
                        <Surface>
                            <div className="loc" style={{ maxWidth: 380, padding: '16px 20px', gap: 14 }}>
                                <span className="pin"><Ic id="map-pin" /></span>
                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <div className="kicker">Ubicación de lavado</div>
                                    <div className="value" style={{ fontSize: 16 }}>Casa <Ic id="chevron" /></div>
                                </div>
                            </div>
                        </Surface>
                    </Piece>
                    <Piece label="PIN de seguridad">
                        <Surface>
                            <div className="pin-box" style={{ alignItems: 'center', gap: 10 }}><small>PIN seguridad</small><b style={{ fontFamily: LEXEND, fontWeight: 900, fontSize: 32, padding: '14px 24px' }}>4821</b></div>
                        </Surface>
                    </Piece>
                </div>
            </Block>

            {/* Fundamentos */}
            <Block title="Íconos, espacios y bordes, siempre de la misma escala.">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-14 lg:gap-20">
                    <ul aria-label="Íconos de la app" className="grid grid-cols-4 sm:grid-cols-8 lg:grid-cols-4 gap-y-10 text-neutral-200">
                        {ICONS.map((id, i) => (
                            <motion.li key={id} className="ds-embed grid place-items-center" style={{ background: 'transparent', color: 'inherit' }} initial={reduce ? false : { opacity: 0, scale: 0.8 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ duration: 0.35, delay: (i % 8) * 0.04, ease: OUT }}><Ic id={id} size={28} /></motion.li>
                        ))}
                    </ul>
                    <div className="space-y-14">
                        <ul aria-label="Escala de espacios en píxeles" className="flex items-end justify-between gap-3">
                            {SPACES.map((n, i) => (
                                <li key={n} className="flex flex-col items-center gap-4">
                                    <motion.span className="block bg-[#3b82f6] rounded-[3px] origin-bottom" style={{ width: n, height: n }} initial={reduce ? false : { scale: 0 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ duration: 0.45, delay: i * 0.05, ease: OUT }} />
                                    <span className="text-sm text-neutral-400 tabular-nums">{n}</span>
                                </li>
                            ))}
                        </ul>
                        <ul aria-label="Escala de bordes redondeados en píxeles" className="flex justify-between gap-3">
                            {RADII.map((n, i) => (
                                <li key={n} className="flex flex-col items-center gap-4">
                                    <motion.span className="block w-10 h-10 min-[375px]:w-12 min-[375px]:h-12 sm:w-16 sm:h-16 border-t-2 border-l-2 border-neutral-300" initial={reduce ? false : { borderTopLeftRadius: 0 }} whileInView={{ borderTopLeftRadius: Math.min(n, 64) }} viewport={{ once: true }} transition={{ duration: 0.6, delay: 0.2 + i * 0.06, ease: OUT }} />
                                    <span className="text-sm text-neutral-400 tabular-nums">{n === 999 ? 'Píldora' : n}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </Block>

            {/* Movimiento */}
            <Block title="El movimiento responde a lo que hacés.">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-x-6 gap-y-12"><PressDemo /><ShakeDemo /><OnlineDemo /></div>
            </Block>

            {/* En la app */}
            <Block title="Y así se ve en la app.">
                <ul className="grid grid-cols-1 sm:grid-cols-3 gap-10 sm:gap-6">
                    {SCREENS.map((s, i) => (
                        <li key={s.src}><Reveal delay={i * 0.06}>
                            <img src={s.src} alt={s.alt} loading="lazy" className="w-full aspect-[750/1310] object-cover object-top rounded-3xl" />
                            <p className="mt-4 text-sm text-neutral-400">{s.label}</p>
                        </Reveal></li>
                    ))}
                </ul>
            </Block>
        </div>
    );
}
