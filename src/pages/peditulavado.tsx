import { motion, useReducedMotion } from 'framer-motion';
import { Link, useSearchParams } from 'react-router-dom';
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import OrderStory from '../components/ds/OrderStory';
import Board from '../components/ptl/Board';
import { BeforeAfter, NewIdentity } from '../components/ptl/Gallery';
import { useLexend } from '../components/ptl/lexend';
import Moodboard from '../components/ptl/Moodboard';
import UiKit from '../components/ptl/UiKit';
import { More, Part, Rise } from '../components/ptl/ui';
import { useViewer, ViewerProvider, type ViewItem } from '../components/ptl/Viewer';
// El design system de la primera identidad se descarga solo cuando se abre
const PeditulavadoDesignSystem = lazy(() => import('../components/PeditulavadoDesignSystem'));

const PROJECT_FACTS = [
    { label: 'Rol', value: 'Founder & Product Designer (proyecto individual)' },
    { label: 'Período', value: 'Enero 2026 – hoy · lanzado en agosto' },
    { label: 'Plataforma', value: 'Webapp, sin descarga' },
    { label: 'Zona', value: 'Córdoba, Argentina' },
    { label: 'Usuarios', value: 'Cliente y profesional' },
];

// Las ocho partes del caso, en orden. Cada una tiene su link (?seccion=...).
const PARTS = [
    { id: 'primera-identidad', label: 'Primera identidad' },
    { id: 'por-que', label: 'Por qué la cambié' },
    { id: 'moodboard', label: 'Moodboard' },
    { id: 'ui-kit', label: 'UI kit' },
    { id: 'flujos', label: 'Flujos' },
    { id: 'pantallas', label: 'Todas las pantallas' },
    { id: 'antes-y-despues', label: 'Antes y después' },
    { id: 'identidad-nueva', label: 'Identidad nueva' },
] as const;
// Links de las pestañas anteriores, que siguen andando
const OLD_LINKS: Record<string, string> = { 'design-system': 'design-system-anterior', rebranding: 'por-que' };

const OLD_COLORS = [
    ['Marca', '#2563eb'], ['Lavador', '#db2777'], ['Certificado', '#7c3aed'], ['Éxito', '#059669'], ['Calificación', '#f59e0b'], ['Fondo', '#050814'],
];

const PROCESS = '/peditulavado/nueva/proceso';
const PATHS: { title: string; text: string; image: ViewItem['images'][number] }[] = [
    {
        title: '“Lavame”',
        text: 'Amarillo, autos dibujados y la palabra escrita con el dedo en el vidrio sucio. Tenía gracia, pero quedaba infantil para una app en la que pagás y le abrís la puerta a alguien.',
        image: { src: `${PROCESS}/camino-lavame.webp`, width: 1600, height: 1896, alt: 'Seis pantallas del camino Lavame: fondos amarillos y azules, un auto dibujado sucio y la palabra LAVAME escrita con el dedo' },
    },
    {
        title: 'Todo azul',
        text: 'La gota en 3D sobre un fondo de cápsulas azules. Tenía fuerza, pero cansaba: si todo brilla, nada se destaca.',
        image: { src: `${PROCESS}/camino-todo-azul.webp`, width: 1907, height: 2660, alt: 'Seis pantallas del camino Todo azul: la gota en 3D y fondos de cápsulas azules brillantes' },
    },
];

// Al cambiar un diagrama con el mismo nombre hay que subir el ?v= para que nadie vea el viejo guardado
const FLOWS: { title: string; image: ViewItem['images'][number] }[] = [
    { title: 'Cliente', image: { src: `${PROCESS}/flujo-cliente.webp?v=2`, width: 4320, height: 2320, readable: 1650, alt: 'Diagrama de flujo del cliente: entra sin cuenta, elige lavador y servicio, ingresa con Google si no tiene cuenta, carga fecha, horario y vehículo, espera la respuesta, da el PIN, paga si no tiene suscripción, le lavan el auto y califica. Si nadie toma el pedido, vence.' } },
    { title: 'Lavador', image: { src: `${PROCESS}/flujo-lavador.webp?v=2`, width: 4320, height: 1952, readable: 1650, alt: 'Diagrama de flujo del lavador: se registra, sube DNI, selfie y antecedentes, administración lo aprueba o le pide corregir, vincula Mercado Pago y carga servicios, precios y horario. Después toma un pedido, va al domicilio, ingresa el PIN del cliente, hace el lavado y lo ve en Mis ingresos.' } },
    { title: 'Administración', image: { src: `${PROCESS}/flujo-administracion.webp?v=2`, width: 4050, height: 3056, readable: 1550, alt: 'Diagrama de flujo de la administración: desde el Dashboard se abren cuatro caminos, que son verificar un lavador, seguir los pedidos en curso, cargar un pedido por teléfono y revisar las cuentas.' } },
];

// --- PANTALLAS ANOTADAS: captura real con marcadores numerados que remiten a las notas ---
type Marker = { n: number; x: number; y: number };

function AnnotatedScreen({ src, alt, label, width, height, markers = [], detail = false }: {
    src: string;
    alt: string;
    label: string;
    width: number;
    height: number;
    markers?: Marker[];
    detail?: boolean;
}) {
    return (
        <figure className={`w-full ${detail ? 'max-w-[340px]' : 'max-w-[260px]'}`}>
            <figcaption className="text-[10px] tracking-[0.2em] uppercase text-neutral-500 font-medium mb-3 text-center">
                {label}
            </figcaption>
            <div className={`border border-neutral-800 bg-neutral-900 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.9)] ${detail ? 'rounded-2xl p-1.5' : 'rounded-[1.75rem] p-1.5'}`}>
                <div className="relative">
                    <img
                        src={src}
                        alt={alt}
                        width={width}
                        height={height}
                        loading="lazy"
                        className={`block w-full h-auto ${detail ? 'rounded-xl' : 'rounded-[1.4rem]'}`}
                    />
                    {markers.map((m) => (
                        <span
                            key={m.n}
                            aria-hidden
                            style={{ left: `${m.x}%`, top: `${m.y}%` }}
                            className="absolute -translate-x-1/2 -translate-y-1/2 flex items-center justify-center w-7 h-7 rounded-full bg-[#9FD592] text-[#0a0a0a] text-xs font-bold ring-4 ring-[#9FD592]/25 shadow-lg"
                        >
                            {m.n}
                        </span>
                    ))}
                </div>
            </div>
        </figure>
    );
}

function AnnotationNotes({ notes }: { notes: string[] }) {
    return (
        <ol className="space-y-3 pt-2">
            {notes.map((note, i) => (
                <li key={note} className="flex gap-3 text-sm md:text-base text-neutral-400 font-light leading-relaxed">
                    <span className="flex shrink-0 items-center justify-center w-6 h-6 mt-0.5 rounded-full bg-[#9FD592] text-[#0a0a0a] text-[11px] font-bold">
                        {i + 1}
                    </span>
                    <span>{note}</span>
                </li>
            ))}
        </ol>
    );
}

function DecisionRow({ index, title, children, screens, notes }: {
    index: string;
    title: string;
    children: ReactNode;
    screens?: ReactNode;
    notes?: string[];
}) {
    return (
        <motion.article
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 border-t border-neutral-900 pt-14 md:pt-20"
        >
            <div className={screens ? 'lg:col-span-5 space-y-5' : 'lg:col-span-8 space-y-5'}>
                <span className="block text-xs tracking-[0.2em] text-[#9FD592] font-medium">{index}</span>
                <h4 className="text-2xl md:text-3xl font-light tracking-tight text-neutral-100">{title}</h4>
                <div className="text-base md:text-lg text-neutral-400 font-light leading-relaxed space-y-4">{children}</div>
                {notes && <AnnotationNotes notes={notes} />}
            </div>
            {screens && (
                <div className="lg:col-span-7 flex flex-wrap items-start justify-center gap-6 md:gap-8">
                    {screens}
                </div>
            )}
        </motion.article>
    );
}


function CaseIndex({ active, onSelect }: { active: string; onSelect: (id: string) => void }) {
    const list = useRef<HTMLOListElement>(null);
    // La parte activa queda siempre a la vista dentro de la barra
    useEffect(() => {
        const ol = list.current;
        const el = ol?.querySelector<HTMLElement>('[aria-current]');
        if (ol && el) ol.scrollTo({ left: el.offsetLeft - ol.clientWidth / 2 + el.offsetWidth / 2, behavior: 'smooth' });
    }, [active]);
    return (
        <nav aria-label="Partes del caso" className="sticky top-20 z-40 w-[calc(100%+3rem)] md:w-[calc(100%+6rem)] lg:w-[calc(100%+12rem)] -mx-6 md:-mx-12 lg:-mx-24 bg-[#0a0a0a]/90 backdrop-blur-md border-y border-neutral-900">
            <ol ref={list} className="relative max-w-7xl mx-auto flex gap-1 px-4 md:px-10 py-2 overflow-x-auto" style={{ scrollbarWidth: 'none' }}>
                {PARTS.map((s, i) => (
                    <li key={s.id} className="shrink-0">
                        <button
                            type="button"
                            aria-current={active === s.id ? 'true' : undefined}
                            onClick={() => onSelect(s.id)}
                            className={`min-h-11 px-3.5 rounded-full text-[13px] whitespace-nowrap transition-colors duration-300 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#9FD592] ${active === s.id ? 'bg-[#9FD592] text-[#0a0a0a] font-medium' : 'text-neutral-400 hover:text-neutral-100'}`}
                        >
                            {i + 1}. {s.label}
                        </button>
                    </li>
                ))}
            </ol>
        </nav>
    );
}

function Discarded() {
    const open = useViewer();
    const items = PATHS.map((p) => ({ title: `Camino descartado: ${p.title}`, images: [p.image] }));
    return (
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-8 lg:gap-x-12 gap-y-16">
            {PATHS.map((p, i) => (
                <li key={p.title}>
                    <Rise>
                        <button type="button" onClick={() => open(items, i)} aria-label={`Ampliar el camino ${p.title}`} className="block w-full rounded-3xl overflow-hidden bg-[#dfe3ec] outline-none focus-visible:ring-2 focus-visible:ring-[#9FD592]">
                            <img src={p.image.src} alt={p.image.alt} width={p.image.width} height={p.image.height} loading="lazy" decoding="async" className="block w-full aspect-[4/5] object-cover object-top" />
                        </button>
                        <h3 className="mt-6 text-2xl font-light text-neutral-100">{p.title}</h3>
                        <p className="mt-3 max-w-md text-base text-neutral-400 font-light leading-relaxed">{p.text}</p>
                    </Rise>
                </li>
            ))}
        </ul>
    );
}

function Flows() {
    const open = useViewer();
    const items = FLOWS.map((f) => ({ title: `Flujo: ${f.title}`, images: [f.image] }));
    return (
        <ul className="space-y-14">
            {FLOWS.map((f, i) => (
                <li key={f.title}>
                    <Rise className="relative rounded-2xl md:rounded-3xl overflow-hidden bg-[#ECEDF1]">
                        <div className="overflow-x-auto overscroll-x-contain pb-14 lg:pb-0" tabIndex={0} role="group" aria-label={`Flujo de ${f.title.toLowerCase()}. Se puede desplazar hacia los costados.`}>
                            <img src={f.image.src} alt={f.image.alt} width={f.image.width} height={f.image.height} loading="lazy" decoding="async" style={{ '--w': `${Math.round(f.image.width * 0.23)}px` } as CSSProperties} className="block max-w-none h-auto w-[var(--w)] lg:w-full" />
                        </div>
                        <button type="button" onClick={() => open(items, i)} aria-label={`Ampliar el flujo de ${f.title.toLowerCase()}`} className="absolute right-3 bottom-3 h-11 px-5 rounded-full bg-[#0a0a0a]/90 text-sm text-neutral-100 hover:bg-[#9FD592] hover:text-[#0a0a0a] transition-colors outline-none focus-visible:ring-2 focus-visible:ring-[#9FD592]">Ampliar</button>
                    </Rise>
                </li>
            ))}
        </ul>
    );
}

function Case() {
    useLexend();
    const reduce = useReducedMotion();
    const [params, setParams] = useSearchParams();
    const first = useRef(params.get('seccion'));
    const [active, setActive] = useState<string>('');
    const [oldSystem, setOldSystem] = useState(first.current === 'design-system');

    const goTo = (id: string) => {
        setParams({ seccion: id }, { replace: true, preventScrollReset: true });
        document.getElementById(id)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    };

    // Si se entra con ?seccion=..., la página abre en esa parte
    useEffect(() => {
        const wanted = first.current;
        if (!wanted) return;
        const id = OLD_LINKS[wanted] ?? wanted;
        const t = setTimeout(() => document.getElementById(id)?.scrollIntoView(), 150);
        return () => clearTimeout(t);
    }, []);

    // Marca en la barra la parte que se está leyendo
    useEffect(() => {
        const io = new IntersectionObserver((entries) => {
            entries.forEach((e) => {
                if (e.isIntersecting) setActive(e.target.id);
                else setActive((now) => (now === e.target.id && e.target.id === PARTS[0].id && e.boundingClientRect.top > 0 ? '' : now));
            });
        }, { rootMargin: '-35% 0px -64% 0px' });
        PARTS.forEach((s) => { const el = document.getElementById(s.id); if (el) io.observe(el); });
        return () => io.disconnect();
    }, []);

    const fadeUp = {
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] as const } }
    };

    return (
        <div className="min-h-screen bg-[#0a0a0a] text-neutral-50 flex flex-col items-center px-6 md:px-12 lg:px-24 selection:bg-[#9FD592] selection:text-[#0a0a0a]">

            {/* --- NAVBAR SECUNDARIO --- */}
            <nav className="fixed top-0 left-0 w-full z-50 bg-[#0a0a0a]/80 backdrop-blur-md border-b border-neutral-900/50">
                <div className="max-w-7xl mx-auto px-6 md:px-12 flex justify-between items-center h-20">
                    <Link
                        to="/"
                        className="group flex items-center gap-3 text-neutral-400 hover:text-[#9FD592] transition-colors duration-300 outline-none"
                    >
                        <span className="text-xl font-light mb-1">←</span>
                        <span className="text-[10px] tracking-[0.2em] uppercase font-medium">Volver al Home</span>
                    </Link>
                    <span className="text-[10px] tracking-[0.2em] uppercase text-neutral-600 font-medium">
                        Case Study
                    </span>
                </div>
            </nav>


            {/* --- APERTURA --- */}
            <header className="max-w-6xl w-full pt-36 md:pt-44 pb-16 relative z-10">
                <motion.div initial="hidden" animate="visible" variants={fadeUp}>
                    <span className="inline-block px-4 py-2 border border-[#9FD592]/30 rounded-full text-[10px] tracking-[0.2em] uppercase text-[#9FD592] bg-[#9FD592]/5 mb-8 font-bold">
                        Founder
                    </span>
                    <h1 className="text-5xl md:text-7xl lg:text-[6.5rem] font-light tracking-tighter leading-[0.95] mb-8">
                        Pedí Tu <span className="text-[#9FD592] font-medium">Lavado</span>
                    </h1>
                    <p className="text-xl md:text-3xl text-neutral-300 font-light tracking-tight leading-snug max-w-3xl">
                        Una webapp para que te laven el auto en tu casa. Diseñé la primera versión y, con la app ya funcionando, rehíce toda la identidad.
                    </p>
                </motion.div>
                <figure className="mt-14 md:mt-20">
                    <picture>
                        <source srcSet="/peditulavado-portada.webp" type="image/webp" />
                        <img src="/peditulavado-portada.jpg" alt="Landing de Pedí Tu Lavado con la identidad nueva: fondo azul, título grande y dos celulares con la app" width={1912} height={1275} className="block w-full h-auto rounded-2xl md:rounded-3xl" />
                    </picture>
                    <figcaption className="mt-4 text-sm text-neutral-500">La identidad nueva todavía no está publicada en la app.</figcaption>
                </figure>
            </header>

            {/* --- CONTEXTO, PROBLEMA Y ROL --- */}
            <div className="max-w-6xl w-full grid grid-cols-1 md:grid-cols-12 gap-16 md:gap-x-8 lg:gap-x-12 md:gap-y-24 pt-10 pb-24 md:pb-32 relative z-10">

                <div className="md:col-span-7 space-y-20">
                    <motion.section initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }} variants={fadeUp}>
                        <h3 className="text-xs tracking-[0.3em] uppercase text-[#9FD592] font-bold mb-6 border-b border-neutral-800 pb-4">
                            Contexto
                        </h3>
                        <div className="text-base md:text-lg text-neutral-400 font-light leading-relaxed space-y-6">
                            <p>
                                Pedí Tu Lavado es una webapp que conecta a personas que necesitan un servicio de estética vehicular con profesionales independientes que lo hacen a domicilio. Empezó con el lavado de autos y hoy también incluye otros servicios, como limpieza de tapizados y pulido de ópticas.
                            </p>
                            <p>
                                Funciona en Córdoba, Argentina. Empecé a trabajar en el proyecto entre enero y febrero de 2026 y lo lancé en agosto de 2026.
                            </p>
                        </div>
                    </motion.section>

                    <motion.section initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }} variants={fadeUp}>
                        <h3 className="text-xs tracking-[0.3em] uppercase text-[#9FD592] font-bold mb-6 border-b border-neutral-800 pb-4">
                            Problema
                        </h3>
                        <div className="text-base md:text-lg text-neutral-400 font-light leading-relaxed space-y-6">
                            <p>La idea salió de dos cosas que vi al mismo tiempo.</p>
                            <p>
                                Por un lado, hoy en Argentina hay mucha gente que necesita trabajo o busca una forma de generar ingresos por su cuenta.
                            </p>
                            <p>
                                Por otro, el lavado de autos se hace de la misma forma desde hace años y casi no se digitalizó. Para el cliente, ir a lavar el auto implica perder tiempo y resolver la logística de llevarlo y esperar. Lo mismo pasa con otros servicios de estética vehicular.
                            </p>
                            <p>
                                Mi propuesta fue juntar las dos cosas en una sola plataforma: que pedir un servicio para el auto sea simple para el cliente, y que un profesional independiente pueda ofrecer su trabajo y conseguir clientes sin tener un local.
                            </p>
                        </div>
                    </motion.section>

                    <motion.section initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }} variants={fadeUp}>
                        <h3 className="text-xs tracking-[0.3em] uppercase text-[#9FD592] font-bold mb-6 border-b border-neutral-800 pb-4">
                            Mi rol
                        </h3>
                        <div className="text-base md:text-lg text-neutral-400 font-light leading-relaxed space-y-6">
                            <p>Hice el proyecto solo, de punta a punta:</p>
                            <ul className="space-y-4">
                                <li><span className="text-neutral-200 font-normal">Producto:</span> definí qué problema resolver, para quién y qué entraba en la primera versión.</li>
                                <li><span className="text-neutral-200 font-normal">UX/UI:</span> diseñé los flujos y las pantallas para los dos tipos de usuario, el cliente y el profesional.</li>
                                <li><span className="text-neutral-200 font-normal">Branding:</span> creé la identidad de la marca.</li>
                                <li><span className="text-neutral-200 font-normal">Desarrollo:</span> construí la plataforma con desarrollo asistido por IA.</li>
                                <li><span className="text-neutral-200 font-normal">Lanzamiento y operación:</span> la puse en producción y hoy la opero.</li>
                            </ul>
                        </div>
                    </motion.section>
                </div>

                <div className="md:col-span-5 relative z-10 order-first md:order-none">
                    <div className="sticky top-32 space-y-10">

                        <motion.section initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}>
                            <h3 className="text-xs tracking-[0.3em] uppercase text-[#9FD592] font-bold mb-6">
                                Ficha del proyecto
                            </h3>
                            <dl className="space-y-5 text-sm md:text-base font-light">
                                {PROJECT_FACTS.map((fact) => (
                                    <div key={fact.label} className="border-l border-neutral-800 pl-4">
                                        <dt className="text-[10px] tracking-[0.2em] uppercase text-neutral-500 font-medium mb-1">{fact.label}</dt>
                                        <dd className="text-neutral-200">{fact.value}</dd>
                                    </div>
                                ))}
                            </dl>
                            <p className="mt-8 text-sm text-neutral-500 font-light leading-relaxed">
                                Construido con desarrollo asistido por IA (Claude Code): React, Supabase, Mercado Pago.
                            </p>
                        </motion.section>

                        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="relative z-20">
                            <a
                                href="https://www.peditulavado.com.ar"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="w-full flex justify-center items-center px-8 py-4 bg-[#9FD592]/10 border border-[#9FD592]/50 rounded-xl text-xs tracking-widest uppercase text-[#9FD592] hover:bg-[#9FD592] hover:text-[#0a0a0a] transition-all duration-500 font-bold"
                            >
                                Visitar plataforma
                            </a>
                            <p className="mt-4 text-sm text-neutral-500 font-light">Vas a ver la primera identidad, que es la que está publicada hoy.</p>
                        </motion.div>

                    </div>
                </div>
            </div>

            <CaseIndex active={active} onSelect={goTo} />

            {/* ===================== 1. LA PRIMERA IDENTIDAD ===================== */}
            <section id="primera-identidad" aria-labelledby="primera-identidad-t" className="w-full flex flex-col items-center scroll-mt-36 pt-16 md:pt-24 relative z-10">
                <Rise className="w-full max-w-6xl mb-12 md:mb-16">
                    <span className="block text-sm text-[#9FD592] font-medium mb-5">1 de 8</span>
                    <h2 id="primera-identidad-t" className="text-4xl md:text-6xl font-light tracking-tighter leading-[1] text-balance">La primera identidad</h2>
                    <p className="mt-6 max-w-2xl text-base md:text-lg text-neutral-400 font-light leading-relaxed">
                        La primera versión resolvía lo básico: ver lavadores en un mapa, elegir uno, reservar y pagar. Visualmente tenía fondos casi negros en la landing, pantallas blancas adentro, degradés de azul a violeta y a rosa, títulos con una palabra pintada de otro color y mucha etiqueta chica en mayúsculas.
                    </p>
                </Rise>

                <Rise className="max-w-6xl w-full mb-24 md:mb-40">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">

                    <div className="md:col-span-12 bg-neutral-900 border border-neutral-800 rounded-3xl overflow-hidden shadow-2xl relative group p-2 md:p-6">
                        <div className="aspect-video md:aspect-[16/9] rounded-2xl overflow-hidden relative border border-neutral-800 bg-[#0a0a0a]">
                            <picture>
                                <source srcSet="/peditulavado-mockup.webp" type="image/webp" />
                                <img
                                    src="/peditulavado-mockup.jpg"
                                    alt="Primera identidad: mapa y ficha del lavador en celular"
                                    width={2000}
                                    height={1333}
                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000"
                                />
                            </picture>
                            <div className="absolute bottom-6 left-6 flex items-center gap-3">
                                <span className="text-xs text-white/80 font-medium tracking-wide uppercase bg-black/50 px-3 py-1 rounded backdrop-blur-md">
                                    [ Vista General ]
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="md:col-span-7 bg-neutral-900 border border-neutral-800 rounded-3xl overflow-hidden shadow-2xl p-4 md:p-6 group">
                        <div className="aspect-[4/3] rounded-2xl overflow-hidden relative border border-neutral-800 bg-[#0a0a0a]">
                            <img
                                src="/web/portfolio2.webp"
                                alt="Primera identidad: el mapa en computadora"
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                            />
                            <span className="absolute bottom-6 left-6 text-xs text-white/80 font-medium tracking-wide uppercase bg-black/50 px-3 py-1 rounded backdrop-blur-md">
                                [ Experiencia Web ]
                            </span>
                        </div>
                    </div>

                    <div className="md:col-span-5 bg-neutral-900 border border-neutral-800 rounded-3xl overflow-hidden shadow-2xl p-4 md:p-6 md:mt-16 group">
                        <div className="aspect-[3/4] rounded-2xl overflow-hidden relative border border-neutral-800 bg-[#0a0a0a]">
                            <img
                                src="/web/portfolio.webp"
                                alt="Primera identidad: servicios y reserva en celular"
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                            />
                            <span className="absolute bottom-6 left-6 text-xs text-white/80 font-medium tracking-wide uppercase bg-black/50 px-3 py-1 rounded backdrop-blur-md">
                                [ Experiencia Mobile ]
                            </span>
                        </div>
                    </div>

                </div>
                </Rise>

                {/* --- UN PEDIDO COMPLETO, movido por el scroll --- */}
                <OrderStory />

                {/* --- DECISIONES DE DISEÑO (con pantallas anotadas) --- */}
                <div className="max-w-6xl w-full pt-20 pb-24 md:pb-32">
                    <h3 className="text-2xl md:text-4xl font-light tracking-tight text-neutral-200 max-w-3xl leading-snug mb-4 md:mb-8">
                        Las decisiones que definen cómo funciona la plataforma, con las pantallas donde se ven.
                    </h3>
                    <div className="space-y-14 md:space-y-20">
                    <DecisionRow index="01" title="100% web, sin app">
                        <p>
                            El producto todavía no está terminado. Una webapp me permite iterar mucho más rápido: publico un cambio, mido cómo lo usan y veo el feedback real sin pasar por la revisión de las tiendas. Para el usuario también es más simple, porque no tiene que descargar nada para pedir un servicio.
                        </p>
                    </DecisionRow>

                    <DecisionRow
                        index="02"
                        title="PIN al llegar"
                        notes={[
                            'Mientras el profesional está en camino, el cliente ve un PIN de 4 dígitos.',
                            'Al llegar, el profesional lo ingresa para validar el servicio.',
                        ]}
                        screens={
                            <>
                                <AnnotatedScreen
                                    src="/peditulavado/pin-cliente.jpg"
                                    alt="Vista del cliente: estado del pedido con el PIN de seguridad"
                                    label="Cliente"
                                    width={750}
                                    height={790}
                                    markers={[{ n: 1, x: 71, y: 29 }]}
                                />
                                <AnnotatedScreen
                                    src="/peditulavado/pin-profesional.jpg"
                                    alt="Vista del profesional: validación del PIN al llegar"
                                    label="Profesional"
                                    width={750}
                                    height={1410}
                                    markers={[{ n: 2, x: 9, y: 87 }]}
                                />
                            </>
                        }
                    >
                        <p>
                            Cuando el profesional llega, el cliente le da un PIN. Así se asegura de que la persona que va a su casa es la que envió la plataforma y no otra. Es una decisión de seguridad y de confianza: el cliente abre la puerta de su casa a alguien que no conoce, y el PIN le da una forma concreta de verificarlo.
                        </p>
                    </DecisionRow>

                    <DecisionRow
                        index="03"
                        title="Verificación de identidad y antecedentes"
                        notes={[
                            'DNI, frente y dorso.',
                            'Selfie como prueba de vida.',
                            'Certificado de antecedentes penales del R.N.R., con acceso directo para tramitarlo online.',
                        ]}
                        screens={
                            <AnnotatedScreen
                                src="/peditulavado/verificacion.jpg"
                                alt="Pantalla de verificación del profesional: DNI, selfie y antecedentes"
                                label="Profesional · alta"
                                width={750}
                                height={1550}
                                markers={[
                                    { n: 1, x: 16, y: 51 },
                                    { n: 2, x: 16, y: 76.5 },
                                    { n: 3, x: 16, y: 89.5 },
                                ]}
                            />
                        }
                    >
                        <p>
                            Para que la plataforma sea segura, cada profesional tiene que presentar su DNI, una selfie y un certificado de antecedentes penales del R.N.R. con una antigüedad máxima de 30 días. Sin esa documentación no puede activarse ni recibir pedidos.
                        </p>
                        <p>
                            Es la otra mitad del PIN: el PIN confirma que llegó la persona correcta, y la verificación confirma que esa persona es quien dice ser y no tiene antecedentes.
                        </p>
                    </DecisionRow>

                    <DecisionRow
                        index="04"
                        title="Split de pagos"
                        notes={[
                            'El cliente paga una sola vez, después de validar el PIN y antes de que empiece el lavado.',
                            'En el mismo pedido, el profesional ve $22.000: su parte, ya descontada la comisión.',
                        ]}
                        screens={
                            <>
                                <AnnotatedScreen
                                    src="/peditulavado/pago-cliente.jpg"
                                    alt="Vista del cliente: botón para pagar e iniciar el lavado"
                                    label="Cliente"
                                    width={750}
                                    height={900}
                                    markers={[{ n: 1, x: 9, y: 67 }]}
                                />
                                <AnnotatedScreen
                                    src="/peditulavado/pedido-profesional-detalle.jpg"
                                    alt="Vista del profesional: detalle del pedido con su monto"
                                    label="Profesional · detalle"
                                    width={670}
                                    height={330}
                                    markers={[{ n: 2, x: 70, y: 79 }]}
                                    detail
                                />
                            </>
                        }
                    >
                        <p>
                            El cliente hace un solo pago y la plataforma lo divide automáticamente: una parte va al profesional y otra queda como comisión. Es la forma más simple de repartir la plata: el cliente paga una vez, el profesional recibe lo suyo y yo no tengo que hacer transferencias a mano.
                        </p>
                    </DecisionRow>

                    <DecisionRow
                        index="05"
                        title="Pedir un servicio"
                        notes={[
                            'Cada profesional tiene su ficha, con calificación, nivel y distancia.',
                            'El cliente elige uno de sus servicios y ve el total antes de solicitar.',
                            'La reserva se completa en cuatro pasos: fecha, horario, vehículo y confirmación.',
                        ]}
                        screens={
                            <>
                                <AnnotatedScreen
                                    src="/peditulavado/cliente-servicios.jpg"
                                    alt="Vista del cliente: servicios de un profesional"
                                    label="Cliente · servicios"
                                    width={600}
                                    height={1160}
                                    markers={[
                                        { n: 1, x: 4, y: 14 },
                                        { n: 2, x: 58, y: 92 },
                                    ]}
                                />
                                <AnnotatedScreen
                                    src="/peditulavado/cliente-reserva.jpg"
                                    alt="Vista del cliente: completar reserva en cuatro pasos"
                                    label="Cliente · reserva"
                                    width={600}
                                    height={1124}
                                    markers={[{ n: 3, x: 96, y: 41 }]}
                                />
                            </>
                        }
                    >
                        <p>
                            Mantuve el pedido corto. El cliente carga su ubicación antes, así que pedir empieza directamente por elegir un profesional. Después elige uno de sus servicios, el día, el horario y el vehículo, si tiene más de uno cargado, y confirma.
                        </p>
                    </DecisionRow>

                    <DecisionRow
                        index="06"
                        title="Estados del pedido"
                        notes={[
                            'Durante el lavado, el profesional ve el tiempo transcurrido.',
                            'Al terminar, puede subir una foto del trabajo terminado. El aviso para las fotos del antes aparece en la pantalla del PIN.',
                        ]}
                        screens={
                            <AnnotatedScreen
                                src="/peditulavado/lavado-en-curso.jpg"
                                alt="Vista del profesional: lavado en curso con foto del trabajo terminado"
                                label="Profesional · lavado en curso"
                                width={750}
                                height={1310}
                                markers={[
                                    { n: 1, x: 17, y: 70.5 },
                                    { n: 2, x: 28, y: 81 },
                                ]}
                            />
                        }
                    >
                        <p>
                            Una vez confirmado, el cliente y el profesional ven los mismos estados del pedido: pedido, aceptado, en camino, PIN, pago y lavado.
                        </p>
                        <p>
                            Antes de empezar y al terminar, el profesional puede subir fotos del auto. Es opcional, pero sirve si el auto tiene un rayón, una marca o algún daño previo: queda la evidencia de que ya estaba así y no se culpa al profesional por algo que no hizo.
                        </p>
                    </DecisionRow>
                    </div>
                </div>

                {/* --- DESIGN SYSTEM ANTERIOR: resumen, y completo a pedido --- */}
                <div id="design-system-anterior" className="max-w-6xl w-full scroll-mt-36 border-t border-neutral-900 pt-16 md:pt-20 pb-16 md:pb-24">
                    <h3 className="text-2xl md:text-4xl font-light tracking-tight text-neutral-200 max-w-3xl leading-snug mb-10">
                        El design system de la primera identidad: seis colores y una sola tipografía para toda la app.
                    </h3>
                    <ul className="grid grid-cols-3 md:grid-cols-6 rounded-3xl overflow-hidden border border-white/10 mb-8">
                        {OLD_COLORS.map(([name, hex]) => (
                            <li key={hex} className="h-28 md:h-36 p-3 md:p-4 flex flex-col justify-end text-[13px]" style={{ background: hex, color: name === 'Calificación' ? '#0f172a' : '#fff' }}>{name}</li>
                        ))}
                    </ul>
                    <More expanded={oldSystem} onClick={() => setOldSystem(!oldSystem)}>{oldSystem ? 'Cerrar el design system' : 'Ver el design system completo'}</More>
                </div>
                {oldSystem && (
                    <Suspense fallback={<div className="min-h-[60vh]" />}>
                        <PeditulavadoDesignSystem />
                    </Suspense>
                )}

            {/* --- LANZAMIENTO --- */}
            <motion.section initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }} variants={fadeUp} className="max-w-6xl w-full border-t border-neutral-900 pt-16 md:pt-20 pb-24 md:pb-32 relative z-10">
                <div className="max-w-2xl">
                    <h3 className="text-xs tracking-[0.3em] uppercase text-[#9FD592] font-bold mb-6">
                        Lanzamiento
                    </h3>
                    <div className="text-base md:text-lg text-neutral-400 font-light leading-relaxed space-y-6">
                        <p>
                            Lancé la plataforma en agosto de 2026 en Córdoba. Hoy tiene más de 220 usuarios entre clientes y profesionales.
                        </p>
                        <p>
                            El proyecto salió en El Show del Lagarto, un programa de TV local.
                        </p>
                        <a
                            href="https://www.youtube.com/watch?v=JaMCPTRfNcQ"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group inline-flex items-center gap-3 text-sm tracking-wide text-[#9FD592] hover:text-neutral-50 transition-colors duration-300"
                        >
                            <span className="flex items-center justify-center w-9 h-9 rounded-full border border-[#9FD592]/40 group-hover:bg-[#9FD592] group-hover:text-[#0a0a0a] transition-all duration-300">
                                <svg aria-hidden viewBox="0 0 12 12" className="w-3 h-3 ml-0.5" fill="currentColor"><path d="M3 1.5v9l7.5-4.5z" /></svg>
                            </span>
                            Ver la nota en YouTube
                        </a>
                    </div>
                </div>
            </motion.section>

            </section>

            {/* ===================== 2 A 8. LA IDENTIDAD NUEVA ===================== */}
            <Part id="por-que" n={2} title="Por qué la cambié" lead={<p>Con la app en uso se notaban tres cosas:</p>}>
                <ol className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-8 mb-16">
                    {[
                        ['La landing, la app y el panel parecían tres productos distintos.', ''],
                        ['Todo tenía el mismo peso.', 'Lo que de verdad importa, como el PIN, el precio o cuánto falta, estaba en letra chica.'],
                        ['Se parecía a muchas otras apps.', 'Nada decía “lavado de autos”.'],
                    ].map(([a, b]) => (
                        <li key={a} className="border-t border-[#9FD592]/50 pt-5">
                            <p className="text-xl font-light text-neutral-100 leading-snug">{a}</p>
                            {b && <p className="mt-3 text-base text-neutral-400 font-light leading-relaxed">{b}</p>}
                        </li>
                    ))}
                </ol>
                <p className="max-w-2xl text-xl md:text-2xl text-neutral-200 font-light leading-snug mb-24">Lo que no toqué fue el recorrido. La gente ya lo conocía y funcionaba.</p>
                <h3 className="text-3xl md:text-4xl font-light tracking-tight mb-10">Los caminos que descarté</h3>
                <Discarded />
                <p className="mt-16 max-w-2xl text-base md:text-lg text-neutral-400 font-light leading-relaxed">De los dos quedó algo. Del primero, los números bien grandes. Del segundo, la gota en 3D.</p>
            </Part>

            <Part id="moodboard" n={3} title="Moodboard" lead={<p>Fotos de trabajos hechos por los lavadores, la gota, la letra y los cuatro colores que ordenan todo. La idea es la de un auto recién lavado, de noche, con una luz encima.</p>}>
                <Moodboard />
            </Part>

            <Part id="ui-kit" n={4} title="UI kit" lead={<p>Un solo juego de piezas para la landing, el cliente, el lavador y la administración. En claro y en oscuro.</p>}>
                <UiKit />
            </Part>

            <Part id="flujos" n={5} title="Diagramas de flujo" lead={<p>Tres recorridos: el que pide, el que lava y el que administra. La cuenta se pide recién al solicitar, y se paga cuando el lavador ya llegó y pasó el PIN. Usan las formas estándar: óvalo para empezar o terminar, rectángulo para cada paso, rombo para las decisiones y paralelogramo para cargar datos.</p>}>
                <Flows />
            </Part>

            <Part id="pantallas" n={6} title="Todas las pantallas" lead={<><p>246 pantallas y estados unidos con flechas, incluidos los que casi nunca se muestran: cuando nadie toma el pedido, cuando una sección no carga o cuando el lavador cancela.</p><p>Diez son una propuesta y todavía no están en la app: llevan “(propuesta)” al lado del nombre. El Inicio del lavador con ON y OFF también es propuesta en las pantallas donde se ve de fondo.</p></>}>
                <Board />
            </Part>

            <Part id="antes-y-despues" n={7} title="Antes y después" lead={<p>La misma pantalla, con los mismos datos, en las dos identidades. Los datos son de ejemplo y el mapa nuevo sale del diseño.</p>}>
                <BeforeAfter />
            </Part>

            <Part id="identidad-nueva" n={8} title="La identidad nueva" lead={<p>Fondo gris claro, tarjetas negras con una luz azul y números enormes.</p>}>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-8 mb-16">
                    {[
                        ['Un protagonista por pantalla', 'El PIN, la hora, el precio.'],
                        ['El azul es para actuar', 'El rosa es solo del lavador, así cada uno sabe de qué lado está.'],
                        ['Lexend en toda la app', 'Fina en los títulos, pesada en los números.'],
                        ['El logo no cambió', 'Sus cortes blancos son la línea de la calle.'],
                    ].map(([a, b]) => (
                        <li key={a}><h3 className="text-xl font-light text-neutral-100">{a}</h3><p className="mt-2 text-base text-neutral-400 font-light leading-relaxed">{b}</p></li>
                    ))}
                </ul>
                <NewIdentity />
            </Part>

            {/* --- FOOTER SIMPLIFICADO --- */}
            <div className="w-full max-w-7xl px-6 md:px-12 flex flex-col md:flex-row justify-between items-center gap-6 text-[10px] uppercase tracking-[0.2em] text-neutral-600 py-12 border-t border-neutral-900 z-10 relative">
                <span className="font-medium">© 2026 Gonzalo Villagarcía</span>
                <div className="flex gap-8 font-medium">
                    <Link to="/" className="hover:text-white transition-colors duration-300">Home</Link>
                    <a href="#" className="hover:text-white transition-colors duration-300">LinkedIn</a>
                </div>
            </div>

        </div>
    );
}

export default function PediTuLavado() {
    return <ViewerProvider><Case /></ViewerProvider>;
}
