import { motion, useAnimationControls, useInView, useReducedMotion } from 'framer-motion';
import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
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

const MODES = [
    { name: 'Modo claro', bg: '#f8fafc', text: '#0f172a', line: '#e2e8f0', rows: [['Fondo', '#f8fafc'], ['Tarjetas', '#ffffff'], ['Bordes', '#e2e8f0'], ['Texto', '#0f172a'], ['Texto secundario', '#64748b']] },
    { name: 'Modo oscuro', bg: '#050814', text: '#f8fafc', line: '#ffffff1a', rows: [['Fondo', '#050814'], ['Tarjetas', '#0f172a'], ['Bordes', '#ffffff1a'], ['Texto', '#f8fafc'], ['Texto secundario', '#94a3b8']] },
];

const ICONS = [
    ['car', 'Vehículo'], ['drops', 'Lavado'], ['map-pin', 'Ubicación'], ['nav', 'En camino'],
    ['cal', 'Turnos'], ['clock', 'En espera'], ['shield', 'Verificado'], ['award', 'Certificado'],
    ['star', 'Calificación'], ['card', 'Pago'], ['chat', 'Chat'], ['camera', 'Fotos'],
    ['map', 'Mapa'], ['user', 'Lavadores'], ['history', 'Historial'], ['leaf', 'Eco lavado'],
];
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

const Star5 = ({ value }: { value: string }) => <span className="rating"><svg className="ic fill" style={{ width: 14, height: 14 }} aria-hidden><use href="#i-star" /></svg><b>{value}</b></span>;

const WasherCard = () => (
    <div className="wcard certified" style={{ width: 350 }}>
        <div className="ribbon">Certificado</div>
        <div className="av"><div className="img" style={{ background: '#0d9488' }}>T</div><span className="dot" /></div>
        <div className="info">
            <div className="name"><b>Tomás R.</b><Ic id="shield" size={14} /></div>
            <div className="dist"><Ic id="map-pin" size={10} />A 2.4 km</div>
            <div className="course"><Ic id="award" size={10} />Hizo el curso de lavado</div>
        </div>
        <div className="side"><Star5 value="5.0" /></div>
    </div>
);
const BusyCard = () => (
    <div className="wcard" style={{ width: 350 }}>
        <div className="av"><div className="img" style={{ background: '#9333ea' }}>S</div><span className="busy-ic"><Ic id="clock" size={12} /></span></div>
        <div className="info">
            <div className="name"><b>Sofía M.</b><span className="badge busy">Ocupado</span></div>
            <div className="dist"><Ic id="map-pin" size={10} />A 2.1 km</div>
        </div>
        <div className="side"><Star5 value="4.8" /></div>
    </div>
);
const OfflineCard = () => (
    <div className="wcard offline" style={{ width: 350 }}>
        <div className="av"><div className="img" style={{ background: '#64748b' }}>A</div></div>
        <div className="info">
            <div className="name"><b>Andrés L.</b><Ic id="shield" size={14} /></div>
            <div className="dist"><Ic id="map-pin" size={10} />A 1.3 km</div>
        </div>
        <div className="side"><div className="off"><b>Offline</b><span>Solo reservas a futuro</span></div></div>
    </div>
);

const Location = () => (
    <div className="loc" style={{ maxWidth: 380, padding: '16px 20px', gap: 14 }}>
        <span className="pin"><Ic id="map-pin" /></span>
        <div style={{ flex: 1, minWidth: 0 }}>
            <div className="kicker">Ubicación de lavado</div>
            <div className="value" style={{ fontSize: 16 }}>Casa <Ic id="chevron" /></div>
        </div>
    </div>
);

// Marcadores de MapView.tsx
const MARKERS = [
    { state: 'online', letter: 'M', color: '#65a30d', label: 'Martín G.', name: 'Disponible' },
    { state: 'certified', letter: 'T', color: '#0d9488', label: 'Tomás R.', name: 'Certificado', icon: true },
    { state: 'busy', letter: 'S', color: '#9333ea', label: 'LAVANDO', name: 'Ocupado', dot: '#6366f1' },
    { state: 'offline', letter: 'A', color: '#64748b', label: 'SOLO RESERVAS', name: 'Offline', dot: '#94a3b8' },
];
const Markers = () => (
    <div className="ds-embed" data-mode="claro" style={{ fontFamily: LEXEND, background: "#e8ecef url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cpath d='M0 40h120M0 90h120M30 0v120M85 0v120' stroke='%23ffffff' stroke-width='6'/%3E%3C/svg%3E\")" }}>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-y-10 px-4 py-12 xl:[zoom:1.2]">
            {MARKERS.map((m) => (
                <div key={m.state} className={`mpin ${m.state}`} style={{ padding: 0, background: 'none', border: 0, boxShadow: 'none' }}>
                    <div className="ring"><div className="face" style={{ background: m.color }}>{m.letter}</div>{m.state !== 'offline' && <span className="sdot" />}</div>
                    <span className="label" style={m.state === 'busy' ? { background: 'rgba(255,255,255,.92)', color: '#1e293b' } : undefined}>
                        {m.icon && <Ic id="award" size={12} />}
                        {m.dot && <span className="w-1.5 h-1.5 rounded-full" style={{ background: m.dot }} />}
                        {m.label}
                    </span>
                </div>
            ))}
        </div>
    </div>
);

// Franja de color que marca un espacio sobre la pieza real
const Gap = ({ style, color = '#2563eb' }: { style: CSSProperties; color?: string }) => <span aria-hidden className="absolute" style={{ background: color, opacity: 0.35, ...style }} />;
const MeasuredCard = () => (
    <div className="wcard" style={{ width: 350, flexWrap: 'nowrap' }}>
        <Gap style={{ top: 0, left: 0, right: 0, height: 14 }} />
        <Gap style={{ bottom: 0, left: 0, right: 0, height: 14 }} />
        <Gap style={{ top: 14, bottom: 14, left: 0, width: 14 }} />
        <Gap style={{ top: 14, bottom: 14, right: 0, width: 14 }} />
        <Gap style={{ top: 14, bottom: 14, left: 62, width: 14 }} />
        <div className="av"><div className="img" style={{ background: '#0f766e' }}>T</div><span className="dot" /></div>
        <div className="info">
            <div className="name"><b>Tomás R.</b><Ic id="shield" size={14} /></div>
            <div className="dist"><Ic id="map-pin" size={10} />A 2.4 km</div>
        </div>
        <div className="side" style={{ position: 'relative', alignSelf: 'stretch', justifyContent: 'center' }}><Gap style={{ top: 0, bottom: 0, left: -14, width: 14 }} /><Star5 value="5.0" /></div>
    </div>
);

const WasherPlain = () => (
    <div className="wcard" style={{ width: 340 }}>
        <div className="av"><div className="img" style={{ background: '#0f766e' }}>T</div><span className="dot" /></div>
        <div className="info">
            <div className="name"><b>Tomás R.</b><Ic id="shield" size={14} /></div>
            <div className="dist"><Ic id="map-pin" size={10} />A 2.4 km</div>
        </div>
        <div className="side"><Star5 value="5.0" /></div>
    </div>
);

const RADII: { px: number; name: string; piece: ReactNode }[] = [
    { px: 10, name: 'Calificación', piece: <span className="[zoom:1.8]"><Star5 value="5.0" /></span> },
    { px: 12, name: 'Foto del lavador', piece: <span className="grid place-items-center w-12 h-12 rounded-[12px] text-white text-lg font-bold [zoom:1.5]" style={{ background: '#0f766e' }}>T</span> },
    { px: 16, name: 'Dígitos del PIN', piece: <div className="otp" style={{ gap: 6, padding: 0, background: 'transparent' }}>{['4', '8', '2', '1'].map((d) => <span key={d} style={{ background: '#0f172a' }}>{d}</span>)}</div> },
    { px: 20, name: 'Tarjeta de lavador', piece: <div className="[zoom:.8] min-[400px]:[zoom:.9] lg:[zoom:.85]"><WasherPlain /></div> },
    { px: 24, name: 'Ubicación de lavado', piece: <Location /> },
    { px: 32, name: 'Barra inferior', piece: <div className="[zoom:.72] min-[400px]:[zoom:.85] lg:[zoom:.66] xl:[zoom:.8]"><BottomNav /></div> },
];

function BottomNav() {
    return (
        <div className="bnav" style={{ marginTop: 24 }}>
            <a className="active"><Ic id="user" size={24} />Lavadores</a>
            <a><Ic id="cal" size={24} />Agenda</a>
            <div className="fab idle"><span><Ic id="map" size={28} /></span></div>
            <a><Ic id="history" size={24} />Historial</a>
            <a><Ic id="grid" size={24} />Mi Perfil</a>
        </div>
    );
}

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
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                    {MODES.map((m) => (
                        <Reveal key={m.name}>
                            <div className="rounded-3xl border border-white/10 p-6 md:p-8" style={{ background: m.bg, color: m.text }}>
                                <p className="text-lg font-medium mb-4">{m.name}</p>
                                <ul>
                                    {m.rows.map(([name, hex]) => (
                                        <li key={name} className="flex items-center gap-4 py-3 border-t text-sm" style={{ borderColor: m.line }}>
                                            <span className="w-7 h-7 rounded-full shrink-0" style={{ background: hex, boxShadow: `inset 0 0 0 1px ${m.text}33` }} />
                                            <span className="flex-1">{name}</span>
                                            <span className="tabular-nums">{hex === '#ffffff1a' ? 'Blanco al 10 %' : hex}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </Reveal>
                    ))}
                </div>
            </Block>

            {/* Tipografía */}
            <Block title="Una sola tipografía para toda la app.">
                <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_1fr] gap-12 lg:gap-16 items-end" style={{ fontFamily: LEXEND }}>
                    <p className="text-neutral-100 leading-none text-[clamp(4.5rem,12vw,9rem)] whitespace-nowrap overflow-hidden pb-[0.06em]" style={{ letterSpacing: '-0.04em' }}>
                        <motion.span className="inline-block" initial={reduce ? false : { y: '105%' }} whileInView={{ y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8, ease: OUT }}>Lexend</motion.span>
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

            {/* Componentes, en el orden de un pedido */}
            <Block title="Elegir un lavador.">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-12">
                    <Piece label="Tarjeta de lavador certificado, en modo claro y oscuro" wide>
                        <div className="grid grid-cols-1 lg:grid-cols-2">
                            <Surface><WasherCard /></Surface>
                            <Surface mode="oscuro"><WasherCard /></Surface>
                        </div>
                    </Piece>
                    <Piece label="Lavador ocupado"><Surface><BusyCard /></Surface></Piece>
                    <Piece label="Lavador offline: solo acepta reservas"><Surface><OfflineCard /></Surface></Piece>
                    <Piece label="En el mapa: disponible, certificado, ocupado y offline" wide><Markers /></Piece>
                    <Piece label="Ubicación de lavado"><Surface><Location /></Surface></Piece>
                    <Piece label="Filtro por servicio">
                        <Surface><div className="chips md:max-lg:[zoom:.86]">{['Todos', 'Lavados', 'Tapizados', 'Pulidos'].map((c, i) => <span key={c} className={`chip ${i ? '' : 'active'}`} style={{ padding: '6px 10px', fontSize: 13 }}>{c}</span>)}</div></Surface>
                    </Piece>
                </div>
            </Block>

            <Block title="Seguir el pedido.">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-12">
                    <Piece label="Estados del pedido" wide>
                        <Surface>
                            <div className="steps max-[374px]:[&_.c]:!w-9 max-[374px]:[&_.c]:!h-9 max-[374px]:[&_span]:!text-[8px] max-[374px]:!gap-0.5" style={{ maxWidth: 640 }}>
                                {STEPS.map(([label, icon, state]) => (
                                    <div key={label} className={`step ${state}`}><span className="c"><Ic id={icon} size={18} /></span><span>{label}</span></div>
                                ))}
                            </div>
                        </Surface>
                    </Piece>
                    <Piece label="Chat con el lavador">
                        <Surface>
                            <div className="chatcard">
                                <div className="ch-head"><span><span className="ch-av">T</span>Tomás</span><Ic id="x" size={20} /></div>
                                <div className="ch-body">
                                    <div className="bubble other">Hola, estoy llegando en 5 minutos.<small>14:52</small></div>
                                    <div className="bubble me">¡Perfecto! El auto está en la puerta.<small>14:53</small></div>
                                </div>
                                <div className="ch-foot"><div className="ch-input">Mensaje...</div><span className="ch-send"><Ic id="send" /></span></div>
                            </div>
                        </Surface>
                    </Piece>
                    <div className="grid gap-12 content-between min-w-0">
                        <Piece label="PIN de seguridad">
                            <Surface>
                                <div className="pin-box" style={{ alignItems: 'center', gap: 10 }}><small>PIN seguridad</small><b style={{ fontFamily: LEXEND, fontWeight: 900, fontSize: 32, padding: '14px 24px' }}>4821</b></div>
                            </Surface>
                        </Piece>
                        <Piece label="Avisos: salió bien y hubo un error">
                            <Surface>
                                <div className="toast success"><Ic id="check-circle" /><div>¡Trabajo aceptado!</div></div>
                                <div className="toast error"><Ic id="alert" /><div>No se pudo tomar el pedido. Revisá tu conexión e intentá de nuevo.</div></div>
                            </Surface>
                        </Piece>
                    </div>
                </div>
            </Block>

            <Block title="Pagar y calificar.">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-12">
                    <Piece label="Elegir cómo pagar">
                        <Surface>
                            <div className="paybox w-full max-w-[360px] [&_.btn]:!rounded-[16px] [&_.btn]:!text-[11px] [&_.btn]:!font-bold [&_.btn]:!tracking-wide">
                                <p>¿CÓMO QUERÉS PAGAR?</p>
                                <span className="btn primary block" style={{ display: 'flex' }}><Ic id="drops" />Dinero en MP o débito — $25.000</span>
                                <span className="btn secondary block" style={{ display: 'flex', background: 'var(--surface)' }}><Ic id="card" />Tarjeta de crédito — $26.900</span>
                                <small>El precio con crédito incluye el costo de financiación de Mercado Pago.</small>
                            </div>
                        </Surface>
                    </Piece>
                    <Piece label="Historial de pagos">
                        <Surface>
                            <div className="card wallet">
                                {[['Lavado completo', '08 oct, 15:40', 'Tomás', 'Mercado Pago', '$25.000', true], ['Lavado básico', '02 oct, 10:15', 'Martín', 'Efectivo', '$11.000', false]].map(([name, date, who, how, amount, paid]) => (
                                    <div key={name as string} className="wrow">
                                        <div className="l"><span className={`ico ${paid ? 'in' : 'pend'}`}><Ic id={paid ? 'check-circle' : 'clock'} /></span><div style={{ minWidth: 0 }}><b style={{ whiteSpace: 'normal' }}>{name}</b><div className="meta">{date}<i /><span className="who">{who}</span><i />{how}</div></div></div>
                                        <div className="r"><b>{amount}</b><small className={paid ? 'paid' : 'pend'}>{paid ? 'Pagado' : 'Pendiente'}</small></div>
                                    </div>
                                ))}
                            </div>
                        </Surface>
                    </Piece>
                    <Piece label="Reseña">
                        <Surface>
                            <div className="rv-card" style={{ width: 260 }}>
                                <div className="top"><div className="who"><span className="av">L</span><div><h6 style={{ fontWeight: 700 }}>Lucía</h6><span className="when">hace 2 días</span></div></div><span className="score"><svg className="ic fill" aria-hidden><use href="#i-star" /></svg>5</span></div>
                                <p>"Muy puntual y el auto quedó impecable. ¡Gracias!"</p>
                            </div>
                        </Surface>
                    </Piece>
                    <Piece label="Medallas del lavador">
                        <Surface>
                            {[['gold', '🥇 Oro'], ['silver', '🥈 Plata'], ['bronze', '🥉 Bronce']].map(([level, text]) => (
                                <span key={level} className={`level ${level}`} style={{ fontSize: 14, padding: '6px 14px' }}>{text}</span>
                            ))}
                        </Surface>
                    </Piece>
                </div>
            </Block>

            <Block title="Lo que se repite en todas las pantallas.">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-12">
                    <Piece label="Botones: cliente, lavador, secundario y destructivo">
                        <Surface><span className="btn md primary">Pedir lavado</span><span className="btn md washer">Aceptar</span><span className="btn md secondary">Buscar otro</span><span className="btn md danger">Cancelar</span></Surface>
                    </Piece>
                    <Piece label="Estados del botón: mouse encima, presionado, foco, deshabilitado">
                        <Surface>{['is-hover', 'is-pressed', 'is-focus', 'is-disabled'].map((st) => <span key={st} className={`btn md primary ${st}`}>Pedir lavado</span>)}</Surface>
                    </Piece>
                    <Piece label="Campo de texto: con foco y con error">
                        <Surface><div className="w-full max-w-xs space-y-4"><div className="input focus">AB 123 CD</div><div className="input error">AB 12</div></div></Surface>
                    </Piece>
                    <Piece label="Ventana para quien todavía no tiene cuenta">
                        <Surface>
                            <div className="modal dark" style={{ maxWidth: 340 }}>
                                <span className="kick"><Ic id="user" size={14} />Creá tu cuenta</span>
                                <h5 style={{ fontWeight: 900 }}>Necesitás una cuenta</h5>
                                <p>Creá tu cuenta gratis para ver el historial de tus lavados.</p>
                                <span className="btn primary block" style={{ display: 'flex', width: '100%', borderRadius: 20, textTransform: 'none', letterSpacing: 0, fontWeight: 700 }}>Crear cuenta / Iniciar sesión</span>
                            </div>
                        </Surface>
                    </Piece>
                </div>
            </Block>

            {/* Medidas, sobre piezas reales */}
            <Block title="Cuanto más grande la pieza, más redondeado el borde.">
                <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-12">
                    {RADII.map((r) => (
                        <li key={r.px} className="min-w-0"><Reveal>
                            <div aria-hidden className="rounded-3xl overflow-hidden border border-white/10">
                                <div className="ds-embed flex items-center h-52 px-5" data-mode="claro" style={{ background: 'var(--bg)', color: 'var(--text-primary)', fontFamily: LEXEND }}><div className="w-full min-w-0 flex justify-center">{r.piece}</div></div>
                            </div>
                            <p className="mt-4 flex justify-between gap-4 text-sm text-neutral-400"><span>{r.name}</span><span className="text-neutral-200 tabular-nums">{r.px} px</span></p>
                        </Reveal></li>
                    ))}
                </ul>
            </Block>

            <Block title="El mismo aire adentro de la tarjeta y entre sus partes.">
                <Reveal>
                    <div role="img" aria-label="Dos tarjetas de lavador con sus espacios marcados: 14 píxeles adentro y 16 entre tarjetas" className="rounded-3xl overflow-hidden border border-white/10">
                        <div className="ds-embed flex justify-center px-4 py-14" data-mode="claro" style={{ background: 'var(--bg)', color: 'var(--text-primary)', fontFamily: LEXEND }}>
                            <div className="w-full max-w-[350px] sm:[zoom:1.4] lg:[zoom:1.8]">
                                <MeasuredCard />
                                <div className="relative h-4 w-[350px] max-w-full"><Gap color="#db2777" style={{ inset: 0 }} /></div>
                                <MeasuredCard />
                            </div>
                        </div>
                    </div>
                    <ul className="mt-5 flex flex-wrap gap-x-10 gap-y-3 text-sm text-neutral-400">
                        <li className="flex items-center gap-3"><span aria-hidden className="w-3 h-3 rounded-[3px] bg-[#3b82f6]" />14 px adentro de la tarjeta y entre foto, texto y calificación</li>
                        <li className="flex items-center gap-3"><span aria-hidden className="w-3 h-3 rounded-[3px] bg-[#ec4899]" />16 px entre una tarjeta y la otra</li>
                    </ul>
                </Reveal>
            </Block>

            <Block title="Cada ícono significa siempre lo mismo.">
                <ul className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-x-4 gap-y-12 text-neutral-200">
                    {ICONS.map(([id, name], i) => (
                        <motion.li key={id} className="flex flex-col items-center gap-4 text-center" initial={reduce ? false : { opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.35, delay: (i % 8) * 0.04, ease: OUT }}>
                            <span className="ds-embed" style={{ background: 'transparent', color: 'inherit' }}><Ic id={id} size={28} /></span>
                            <span className="text-sm text-neutral-400">{name}</span>
                        </motion.li>
                    ))}
                </ul>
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
