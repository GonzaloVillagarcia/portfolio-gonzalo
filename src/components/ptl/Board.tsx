import { useEffect, useRef, useState } from 'react';
import { Choice, More, Rise } from './ui';
import { useViewer, type ViewItem } from './Viewer';

type BoardRole = 'cliente' | 'lavador' | 'administracion';
const DIR = '/peditulavado/nueva';

// Tamaño real de cada tramo del tablero, para reservar el lugar antes de que cargue
const TRAMOS: Record<BoardRole, [string, number, number][]> = {
    cliente: [['Elegir lavador', 3418, 1270], ['Reservar', 3418, 1270], ['Seguir el lavado', 3418, 1270], ['Siempre a la vista', 3483, 1210], ['Tu cuenta', 3236, 1406], ['Suscripción', 1892, 1406], ['Ser lavador', 1892, 1406], ['Primeros pasos', 3418, 1270], ['Cambios y cuenta', 3418, 1513], ['Avisos y ayuda', 3418, 1692], ['Novedades', 1892, 1738], ['Sorteo', 3455, 1820], ['Después del sorteo', 1220, 1777], ['El premio del sorteo', 3236, 1423], ['Tienda y legales', 1472, 2564], ['Cuando no hay nada, o algo falla', 3418, 1270], ['Detalles del pedido', 3418, 1281], ['Más de tu cuenta', 3236, 2141], ['Casos de la reserva', 3236, 1804], ['Lo que faltaba del sorteo y los planes', 2564, 1728], ['Más casos del cliente', 3236, 2194]],
    lavador: [['Recibir pedidos', 3418, 1653], ['Hacer el lavado', 3418, 1507], ['Cambios y ayudantes', 2555, 2422], ['Siempre a la vista', 2564, 1798], ['Su plata', 3236, 2327], ['Su oferta', 3236, 2066], ['Si publica sus contactos', 1892, 1714], ['Su perfil', 3418, 2298], ['Empezar', 3236, 1529], ['Novedades', 1892, 1725], ['Más del trabajo', 3504, 1146], ['Más de su cuenta', 3418, 1434], ['Preguntas antes de hacer algo', 3236, 1920], ['Su verificación y sus datos', 3236, 1801], ['Más de su trabajo', 3418, 2081]],
    administracion: [['General', 2564, 2308], ['Personas', 1892, 1814], ['Dinero', 1892, 2351], ['Crecimiento', 2644, 2481], ['Sistema', 522, 2439], ['Pedidos, por dentro', 3483, 1709], ['Personas, por dentro', 3455, 1732], ['Suscripciones, por dentro', 2564, 2009], ['Sorteo y tienda, por dentro', 3236, 1750], ['Casos puntuales: dinero', 2564, 1456], ['Casos puntuales: personas y app', 2564, 1406], ['Más de cada pantalla', 2277, 2519], ['Suscripciones y sorteo, los formularios', 3035, 2441]],
};
const NAMES: Record<BoardRole, string> = { cliente: 'Cliente', lavador: 'Lavador', administracion: 'Administración' };
const FILE: Record<BoardRole, string> = { cliente: 'app', lavador: 'lavador', administracion: 'admin' };

function BoardDialog({ title, src, onClose }: { title: string; src: string; onClose: () => void }) {
    const ref = useRef<HTMLDialogElement>(null);
    useEffect(() => {
        const d = ref.current;
        d?.showModal();
        const root = document.documentElement;
        const before = root.style.overflow;
        root.style.overflow = 'hidden';
        return () => { root.style.overflow = before; d?.close(); };
    }, []);
    return (
        <dialog ref={ref} aria-label={title} onCancel={(e) => { e.preventDefault(); onClose(); }} className="fixed inset-0 m-0 w-full h-full max-w-none max-h-none bg-[#0a0a0a] text-neutral-100">
            <div className="flex h-full flex-col">
                <div className="flex shrink-0 items-center justify-between gap-3 px-4 md:px-6 py-2.5">
                    <p className="min-w-0 truncate text-sm md:text-base font-light">{title}</p>
                    <button type="button" autoFocus onClick={onClose} className="shrink-0 h-11 px-5 rounded-full border border-neutral-700 text-sm hover:border-[#9FD592] hover:text-[#9FD592] transition-colors outline-none focus-visible:ring-2 focus-visible:ring-[#9FD592]">Cerrar</button>
                </div>
                <iframe src={src} title={title} className="flex-1 w-full border-0 bg-[#c9ccd4]" />
            </div>
        </dialog>
    );
}

export default function Board() {
    const open = useViewer();
    const [role, setRole] = useState<BoardRole>('cliente');
    const [all, setAll] = useState(false);
    const [board, setBoard] = useState<{ title: string; src: string } | null>(null);
    const list = TRAMOS[role];
    const items: ViewItem[] = list.map(([title, width, height], i) => ({
        title: `${NAMES[role]}: ${title}`,
        images: [{ src: `${DIR}/tramos/${role}-${String(i + 1).padStart(2, '0')}.webp`, width, height, alt: `Tramo del tablero de ${NAMES[role].toLowerCase()}: ${title}. Pantallas unidas con flechas.` }],
    }));
    const shown = all ? items : items.slice(0, 3);

    return (
        <div>
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 mb-8">
                <Choice label="Parte del tablero" value={role} onChange={(r) => { setRole(r); setAll(false); }} options={(Object.keys(NAMES) as BoardRole[]).map((id) => ({ id, label: NAMES[id] }))} />
                <div className="flex flex-wrap gap-3">
                    {(['celular', 'computadora'] as const).map((d) => (
                        <More key={d} onClick={() => setBoard({ title: `Tablero de ${NAMES[role].toLowerCase()} en ${d}`, src: `${DIR}/tablero/${FILE[role]}-${d}.html` })}>Recorrer en {d}</More>
                    ))}
                </div>
            </div>
            <ul className="space-y-5 md:space-y-6">
                {shown.map((it, i) => {
                    const im = it.images[0];
                    return (
                        <li key={im.src}>
                            <Rise className="relative rounded-2xl md:rounded-3xl bg-[#c9ccd4] overflow-hidden">
                                <div className="overflow-x-auto overscroll-x-contain" tabIndex={0} role="group" aria-label={`${it.title}. Se puede desplazar hacia los costados.`}>
                                    <img
                                        src={im.src}
                                        alt={im.alt}
                                        width={im.width}
                                        height={im.height}
                                        loading="lazy"
                                        decoding="async"
                                        style={{ aspectRatio: `${im.width} / ${im.height}`, ['--w' as string]: `${Math.round(im.width / 2.6)}px` }}
                                        className="block max-w-none h-[400px] sm:h-[480px] w-auto lg:h-auto lg:w-[min(100%,var(--w))] lg:mx-auto"
                                    />
                                </div>
                                <button type="button" onClick={() => open(items, i)} className="absolute right-3 bottom-3 h-11 px-5 rounded-full bg-[#0a0a0a]/90 text-sm text-neutral-100 hover:bg-[#9FD592] hover:text-[#0a0a0a] transition-colors outline-none focus-visible:ring-2 focus-visible:ring-[#9FD592]" aria-label={`Ampliar ${it.title}`}>Ampliar</button>
                            </Rise>
                        </li>
                    );
                })}
            </ul>
            <div className="mt-8 flex justify-center">
                <More expanded={all} onClick={() => setAll(!all)}>{all ? 'Ver menos' : `Ver los ${items.length} tramos de ${NAMES[role].toLowerCase()}`}</More>
            </div>
            {board && <BoardDialog {...board} onClose={() => setBoard(null)} />}
        </div>
    );
}
