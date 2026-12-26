import { useState, type CSSProperties, type ReactNode } from 'react';
import { ICONS, type IconName } from './icons';
import { Choice } from './ui';

// UI kit de la identidad nueva: los mismos valores y textos de la lámina, armados con piezas reales.
const DIR = '/peditulavado/nueva/proceso';
type Mode = 'claro' | 'oscuro';
const THEME = {
    claro: { page: '#ECEDF1', card: '#FFFFFF', ink: '#0D0E11', soft: '#5F6470', line: '#D3D6DE', field: '#ECEDF1', strong: '#0D0E11', onStrong: '#FFFFFF', dark: '#0D0E11' },
    oscuro: { page: '#0D0E11', card: '#1F2229', ink: '#FFFFFF', soft: '#A4A9B6', line: '#2E323B', field: '#262A32', strong: '#FFFFFF', onStrong: '#0D0E11', dark: '#1F2229' },
} as const;
const NUM = 'font-semibold tracking-[-0.06em] leading-[.9]';

const Icon = ({ i, size = 21, fill = 'none' }: { i: IconName; size?: number; fill?: string }) => (
    <svg aria-hidden viewBox="0 0 24 24" width={size} height={size} fill={fill} stroke={fill === 'none' ? 'currentColor' : 'none'} strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" className="shrink-0" dangerouslySetInnerHTML={{ __html: ICONS[i] }} />
);

function Row({ title, note, children }: { title: string; note: string; children: ReactNode }) {
    return (
        <div className="grid grid-cols-1 lg:grid-cols-[210px_minmax(0,1fr)] gap-6 lg:gap-10 py-10 md:py-12 border-t border-[var(--line)]">
            <div>
                <h3 className="font-light text-[28px] tracking-[-0.04em] leading-[1.05]">{title}</h3>
                <p className="mt-3 text-[15px] leading-normal text-[var(--soft)] max-w-md">{note}</p>
            </div>
            <div className="min-w-0">{children}</div>
        </div>
    );
}

function Color({ hex, name, use, className = '', outline }: { hex: string; name: string; use: string; className?: string; outline?: boolean }) {
    const n = [1, 3, 5].map((k) => parseInt(hex.slice(k, k + 2), 16));
    const light = n[0] * 0.3 + n[1] * 0.59 + n[2] * 0.11 > 150;
    return (
        <li className={`flex flex-col justify-between min-h-[132px] md:min-h-[150px] rounded-[22px] p-4 md:p-5 ${className}`} style={{ background: hex, color: light ? '#0D0E11' : '#fff', boxShadow: outline ? 'inset 0 0 0 1px var(--line)' : undefined }}>
            <span className="font-medium text-[15px] md:text-base leading-tight">{name}</span>
            <span className="text-[13px] leading-snug">{hex}<br />{use}</span>
        </li>
    );
}

const Round = ({ i, bg = 'var(--card)', color = 'var(--ink)' }: { i: IconName; bg?: string; color?: string }) => (
    <span className="grid place-items-center w-12 h-12 rounded-full" style={{ background: bg, color }}><Icon i={i} /></span>
);
const Pill = ({ bg, color, icon, children }: { bg: string; color: string; icon?: IconName; children: ReactNode }) => (
    <span className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium" style={{ background: bg, color }}>{icon && <Icon i={icon} size={15} />}{children}</span>
);
const Btn = ({ bg, color = '#fff', off, children }: { bg: string; color?: string; off?: boolean; children: ReactNode }) => (
    <span className="inline-flex items-center gap-2 h-[52px] rounded-full px-7 text-[15px] font-medium" style={{ background: bg, color, opacity: off ? 0.5 : 1 }}>{children}</span>
);
const Nav = ({ items, on, color }: { items: [IconName, string][]; on: number; color: string }) => (
    <div className="flex flex-wrap gap-2">
        {items.map(([i, n], k) => (
            <span key={n} className="flex flex-col items-center justify-center gap-1 w-[70px] h-[70px] rounded-full text-[11px] font-medium" style={{ background: k === on ? color : 'var(--card)', color: k === on ? '#fff' : 'var(--ink)' }}><Icon i={i} size={20} />{n}</span>
        ))}
    </div>
);
const Toggle = ({ on }: { on?: boolean }) => (
    <span className="inline-flex items-center w-12 h-7 rounded-full px-px" style={{ background: on ? '#1F6BFF' : 'var(--off)', justifyContent: on ? 'flex-end' : 'flex-start' }}><i className="block w-[26px] h-[26px] rounded-full bg-white" /></span>
);

export default function UiKit() {
    const [mode, setMode] = useState<Mode>('claro');
    const t = THEME[mode];
    const dark = mode === 'oscuro';
    const vars = { '--card': t.card, '--ink': t.ink, '--soft': t.soft, '--line': t.line, '--field': t.field, '--off': dark ? '#3A3F4A' : '#C3C7D1', background: t.page, color: t.ink, fontFamily: "'Lexend', system-ui, sans-serif" } as CSSProperties;
    const glow = (rgb: string): CSSProperties => ({ background: `radial-gradient(90% 90% at 88% 4%, rgb(${rgb} / .62), rgb(${rgb} / .16) 48%, transparent 74%), ${t.dark}`, color: '#fff' });

    return (
        <div>
            <div className="mb-6"><Choice label="Modo del UI kit" value={mode} onChange={setMode} options={[{ id: 'claro', label: 'Modo claro' }, { id: 'oscuro', label: 'Modo oscuro' }]} /></div>
            <div className="rounded-3xl px-4 sm:px-8 md:px-12 pt-10 md:pt-14 pb-4 transition-colors duration-300 ring-1 ring-inset ring-white/10" style={vars}>
                <div className="flex items-end justify-between gap-4 pb-10 md:pb-12">
                    <div>
                        <p className="font-light tracking-[-0.055em] leading-[.95] text-[56px] md:text-[84px]">UI kit</p>
                        <p className="mt-3 text-base md:text-lg text-[var(--soft)]">Pedí Tu Lavado, modo {mode}</p>
                    </div>
                    <img src={`${DIR}/gota-3d.webp`} alt="" loading="lazy" className="h-24 md:h-40 w-auto" />
                </div>

                <Row title="Colores" note={dark ? 'Negro para el fondo, gris oscuro para las tarjetas y azul para actuar. El rosa es solo del lavador.' : 'Gris para el fondo, negro para lo importante y azul para actuar. El rosa es solo del lavador.'}>
                    <ul className="grid grid-cols-2 md:grid-cols-4 gap-2">
                        <Color hex={t.page} name="Fondo" use="Página y campos" outline />
                        <Color hex={t.strong} name={dark ? 'Blanco' : 'Negro'} use={dark ? 'Texto y lo elegido' : 'Protagonista'} />
                        <Color hex="#1F6BFF" name="Azul" use="Acción y cliente" />
                        <Color hex="#D6006C" name="Rosa" use="Lavador" />
                    </ul>
                    <ul className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2 mt-2">
                        <Color hex={t.card} name="Tarjeta" use="Contenido" />
                        <Color hex={t.soft} name="Texto secundario" use="Aclaraciones" />
                        <Color hex="#DDD6FE" name="Certificado" use="Hizo el curso" />
                        <Color hex="#FFE3A3" name="Oro" use="Medalla y avisos" />
                        <Color hex="#DC2626" name="Rojo" use="Borrar y errores" className="max-lg:col-span-2" />
                    </ul>
                </Row>

                <Row title="Letra" note="Lexend. Títulos finos y grandes, números bien pesados. Sin mayúsculas sostenidas.">
                    <p className="font-light tracking-[-0.05em] leading-none text-[clamp(36px,10.5vw,72px)]">¿Cuándo lavamos?</p>
                    <p className="mt-2 text-sm text-[var(--soft)]">Título de pantalla, 300</p>
                    <div className="mt-8 flex flex-wrap items-end gap-x-10 gap-y-7">
                        <div><p className={`${NUM} text-[clamp(60px,17vw,92px)]`}>$25.000</p><p className="mt-3 text-sm text-[var(--soft)]">Número protagonista, 600</p></div>
                        <div><p className="font-medium text-xl">Lavado completo</p><p className="mt-2 text-sm text-[var(--soft)]">Nombre y botón, 500</p></div>
                        <div><p>Tomás Ruiz ya está en camino.</p><p className="mt-2 text-sm text-[var(--soft)]">Texto, 400</p></div>
                    </div>
                </Row>

                <Row title="Botones" note="Siempre píldora. El lleno de color es la acción principal.">
                    <div className="flex flex-wrap gap-2.5">
                        <Btn bg="#1F6BFF">Pedir lavado <Icon i="ArrowRight" size={19} /></Btn><Btn bg="#D6006C">Aceptar ahora</Btn><Btn bg={t.strong} color={t.onStrong}>Agregar</Btn><Btn bg={t.card} color={t.ink}>Exportar</Btn><Btn bg="#1F6BFF" off>Siguiente</Btn>
                    </div>
                    <div className="flex flex-wrap gap-2.5 mt-4">
                        <Round i="ArrowLeft" /><Round i="X" /><Round i="Pencil" /><Round i="Trash" color={dark ? '#F87171' : '#DC2626'} /><Round i="Plus" bg="#1F6BFF" color="#fff" /><Round i="Camera" bg="#D6006C" color="#fff" />
                    </div>
                    <p className="mt-3 text-sm text-[var(--soft)]">Mínimo 44 px para tocar cómodo con el dedo</p>
                </Row>

                <Row title="Campos y controles" note="Grises, sin borde. El borde aparece solo al elegir.">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 rounded-[28px] bg-[var(--card)] p-5 md:p-7 text-[15px]">
                        <div><p className="text-sm text-[var(--soft)] mb-2">WhatsApp</p><div className="h-[52px] rounded-full bg-[var(--field)] px-5 flex items-center">351 000 0000</div></div>
                        <div><p className="text-sm text-[var(--soft)] mb-2">Buscar</p><div className="h-[52px] rounded-full bg-[var(--field)] px-5 flex items-center gap-3 text-[var(--soft)]"><Icon i="Search" size={18} />Nombre o email</div></div>
                        <div><p className="text-sm text-[var(--soft)] mb-2">Comentario</p><div className="min-h-[88px] rounded-[28px] bg-[var(--field)] p-5 text-[var(--soft)]">Contá cómo te fue</div></div>
                        <div className="flex flex-col justify-center gap-5">
                            <div className="flex text-sm font-medium"><span className="rounded-full px-4 py-3" style={{ background: t.strong, color: t.onStrong }}>Servicios</span><span className="px-3 sm:px-4 py-3">Trabajos</span><span className="px-3 sm:px-4 py-3">Reseñas</span></div>
                            <div className="flex items-center gap-5"><Toggle on /><Toggle /><span className="grid place-items-center w-5 h-5 rounded-md bg-[#1F6BFF] text-white"><Icon i="Check" size={14} /></span><span className="w-5 h-5 rounded-md border border-[var(--off)]" /></div>
                        </div>
                    </div>
                </Row>

                <Row title="Tarjetas" note="28 px de radio, sin borde ni sombra. La negra guarda lo más importante.">
                    <div className="grid grid-cols-2 md:grid-cols-[1.25fr_1fr_.8fr] gap-2">
                        <div className="col-span-2 md:col-span-1 flex flex-col justify-between min-h-[190px] rounded-[28px] p-6" style={glow('31 107 255')}><p>PIN seguridad</p><p className={`${NUM} text-[84px]`}>4821</p></div>
                        <div className="flex flex-col justify-between min-h-[170px] rounded-[28px] p-5 md:p-6" style={glow('214 0 108')}><p>Ganaste este mes</p><p className={`${NUM} text-[clamp(32px,9.4vw,46px)]`}>$88.000</p></div>
                        <div className="flex flex-col justify-between min-h-[170px] rounded-[28px] p-5 md:p-6 bg-[var(--card)]"><p>Terminados hoy</p><p className={`${NUM} text-[64px]`}>2</p></div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-2">
                        <div className="flex items-center gap-4 rounded-[28px] bg-[var(--card)] p-5">
                            <span className="grid place-items-center shrink-0 w-14 h-14 rounded-full text-xl" style={{ background: dark ? '#0B2252' : '#DDE7FF', color: dark ? '#93B9FF' : '#1557D6', boxShadow: '0 0 0 3px #F2B63C' }}>N</span>
                            <div className="flex-1 min-w-0"><p className="font-medium">Nadia Ferreyra</p><p className="text-sm text-[var(--soft)]">Cerca de tu zona, a 0.9 km</p></div>
                            <span className={`${NUM} text-2xl`}>4.8</span><span style={{ color: dark ? '#5B9BFF' : '#1F6BFF' }}><Icon i="Star" size={18} fill="currentColor" /></span>
                        </div>
                        <div className="flex items-center gap-5 rounded-[28px] p-5 px-6 bg-[#1F6BFF] text-white"><span className={`${NUM} text-[52px]`}>1</span><span className="flex-1 font-medium">lavador pidió equipo</span><Icon i="ChevronRight" /></div>
                    </div>
                </Row>

                <Row title="Estados" note="Color suave y una palabra. Nunca solo el color.">
                    <div className="flex flex-wrap gap-2.5">
                        <Pill bg="#DCFCE7" color="#166534">Pagado</Pill><Pill bg="#FEF3C7" color="#92400E">Falta pagar</Pill><Pill bg="#DDE7FF" color="#1246A8">En curso</Pill><Pill bg="#FEE2E2" color="#991B1B">Cancelado</Pill>
                        <Pill bg="#DDD6FE" color="#2E1065" icon="Award">Certificado</Pill><Pill bg="#FFE3A3" color="#5C3D00" icon="Medal">Oro</Pill><Pill bg="#E2E5EC" color="#33363F" icon="Medal">Plata</Pill><Pill bg="#F8D0B8" color="#6B2E0C" icon="Medal">Bronce</Pill>
                    </div>
                </Row>

                <Row title="Vehículos" note="Fotos reales recortadas. Cada categoría se reconoce de un vistazo.">
                    <div className="grid grid-cols-3 gap-2">
                        {[['moto', 'Moto'], ['auto', 'Auto'], ['camioneta', 'Camioneta']].map(([f, n]) => (
                            <div key={f} className="rounded-[22px] md:rounded-[28px] bg-[var(--card)] p-3 md:p-6 text-center">
                                <img src={`${DIR}/${f}.webp`} alt="" loading="lazy" className="h-16 sm:h-24 w-full object-contain" /><p className="mt-3 text-sm md:text-base font-medium">{n}</p>
                            </div>
                        ))}
                    </div>
                </Row>

                <Row title="Íconos" note="Línea fina de 1,75 px, siempre del mismo juego.">
                    <div className="flex flex-wrap gap-2.5">
                        {(['Map', 'MapPin', 'Calendar', 'History', 'User', 'Users', 'Bell', 'Tag', 'Message', 'Phone', 'Shield', 'Wallet', 'Card', 'Banknote', 'Repeat', 'Clock', 'Car', 'Truck', 'Bike', 'Star', 'Gift', 'Ticket', 'Camera', 'Search', 'Settings', 'Megaphone', 'Info', 'Check'] as IconName[]).map((i) => <Round key={i} i={i} />)}
                    </div>
                </Row>

                <Row title="Menús" note="Círculos sueltos en el celular, barra clara en la compu.">
                    <div className="space-y-6">
                        <Nav on={2} color="#1F6BFF" items={[['User', 'Lavadores'], ['Calendar', 'Agenda'], ['Map', 'Mapa'], ['History', 'Historial'], ['Grid', 'Mi Perfil']]} />
                        <Nav on={0} color="#D6006C" items={[['Bell', 'Pedidos'], ['Calendar', 'Agenda'], ['Tag', 'Tarifas'], ['Map', 'Mapa'], ['History', 'Historial'], ['Star', 'Reseñas'], ['User', 'Perfil']]} />
                        <div className="inline-flex gap-1 rounded-full bg-[var(--card)] p-1.5 text-sm md:text-base font-medium">
                            {['Lavadores', 'Historial', 'Mi Perfil'].map((n, k) => <span key={n} className="rounded-full px-3 sm:px-4 md:px-6 py-3" style={k ? undefined : { background: t.strong, color: t.onStrong }}>{n}</span>)}
                        </div>
                    </div>
                </Row>
            </div>
        </div>
    );
}
