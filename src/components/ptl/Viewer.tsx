import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';

export type ViewImage = { src: string; alt: string; width: number; height: number; label?: string; radius?: string; readable?: number };
export type ViewItem = { title: string; images: ViewImage[] };
type Open = (items: ViewItem[], index?: number) => void;

const Ctx = createContext<Open>(() => {});
// eslint-disable-next-line react-refresh/only-export-components
export const useViewer = () => useContext(Ctx);

const BTN = 'flex shrink-0 items-center justify-center min-w-11 h-11 rounded-full border border-neutral-700 text-neutral-200 hover:border-[#9FD592] hover:text-[#9FD592] disabled:opacity-30 disabled:pointer-events-none transition-colors outline-none focus-visible:ring-2 focus-visible:ring-[#9FD592]';
const GAP = 16;

// Visor a pantalla completa: entra entera, se acerca con los botones y se arrastra con el mouse o el dedo.
function Viewer({ items, start, onClose }: { items: ViewItem[]; start: number; onClose: () => void }) {
    const dialog = useRef<HTMLDialogElement>(null);
    const area = useRef<HTMLDivElement>(null);
    const drag = useRef<{ x: number; y: number; l: number; t: number } | null>(null);
    const [index, setIndex] = useState(start);
    const [size, setSize] = useState({ w: 0, h: 0 });
    const [zoom, setZoom] = useState<number | null>(null);
    const item = items[index];

    useEffect(() => {
        const d = dialog.current;
        d?.showModal();
        const root = document.documentElement;
        const before = root.style.overflow;
        root.style.overflow = 'hidden';
        return () => { root.style.overflow = before; d?.close(); };
    }, []);
    useLayoutEffect(() => {
        const el = area.current;
        if (!el) return;
        const measure = () => setSize({ w: el.clientWidth, h: el.clientHeight });
        measure();
        const ro = new ResizeObserver(measure);
        ro.observe(el);
        return () => ro.disconnect();
    }, []);

    const ratio = item.images.reduce((sum, i) => sum + i.width / i.height, 0);
    const label = item.images.some((i) => i.label) ? 32 : 0;
    const gaps = GAP * (item.images.length - 1);
    const pad = size.w < 700 ? 16 : 32;
    const fit = Math.max(0, Math.min(size.w - pad * 2, (size.h - pad * 2 - label) * ratio + gaps));
    // Una lámina ancha en el celular, o una muy larga, arranca acercada para que se pueda leer
    const wide = size.w > 0 && size.h > 0 ? Math.max(fit, Math.min(size.w - pad * 2, 1000), Math.min((size.h * 0.72) * ratio, ratio > 1.2 ? 2000 : 0)) / (fit || 1) : 1;
    const first = item.images.length > 1 && ratio > 1.2 ? 1 : ratio < 0.35 || (size.w < 700 && ratio > 1.2) ? wide : 1;
    // Láminas con texto chico: en el celular abren a un ancho que se puede leer
    const readable = size.w < 700 ? (item.images[0].readable ?? 0) / (fit || 1) : 0;
    const z = zoom ?? Math.min(8, Math.max(first, readable));
    const width = fit * z;

    const go = useCallback((d: number) => { setIndex((i) => Math.min(items.length - 1, Math.max(0, i + d))); setZoom(null); area.current?.scrollTo(0, 0); }, [items.length]);
    const change = (factor: number) => {
        const el = area.current;
        const next = Math.min(8, Math.max(1, z * factor));
        if (!el) return setZoom(next);
        const cx = (el.scrollLeft + el.clientWidth / 2) / el.scrollWidth;
        const cy = (el.scrollTop + el.clientHeight / 2) / el.scrollHeight;
        setZoom(next);
        requestAnimationFrame(() => el.scrollTo(cx * el.scrollWidth - el.clientWidth / 2, cy * el.scrollHeight - el.clientHeight / 2));
    };
    const down = (e: PointerEvent<HTMLDivElement>) => {
        if (e.pointerType !== 'mouse' || e.button !== 0 || !area.current) return;
        drag.current = { x: e.clientX, y: e.clientY, l: area.current.scrollLeft, t: area.current.scrollTop };
        area.current.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent<HTMLDivElement>) => {
        const d = drag.current;
        if (d && area.current) area.current.scrollTo(d.l - (e.clientX - d.x), d.t - (e.clientY - d.y));
    };

    return (
        <dialog
            ref={dialog}
            aria-label={item.title}
            onCancel={(e) => { e.preventDefault(); onClose(); }}
            onKeyDown={(e) => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); }}
            className="fixed inset-0 m-0 w-full h-full max-w-none max-h-none bg-[#0a0a0a] text-neutral-100"
        >
            <div className="flex h-full flex-col">
                <div className="flex shrink-0 items-center gap-2 px-4 md:px-6 py-3 border-b border-neutral-800">
                    <p className="min-w-0 flex-1 truncate text-sm md:text-base font-light">
                        {item.title}
                        {items.length > 1 && <span className="ml-3 text-neutral-500">{index + 1} de {items.length}</span>}
                    </p>
                    <button type="button" className={BTN} aria-label="Alejar" disabled={z <= 1.01} onClick={() => change(1 / 1.5)}>−</button>
                    <button type="button" className={BTN} aria-label="Acercar" disabled={z >= 7.9} onClick={() => change(1.5)}>+</button>
                    <button type="button" autoFocus className={BTN} aria-label="Cerrar" onClick={onClose}>✕</button>
                </div>
                <div
                    ref={area}
                    onPointerDown={down}
                    onPointerMove={move}
                    onPointerUp={() => { drag.current = null; }}
                    onPointerCancel={() => { drag.current = null; }}
                    className="flex-1 min-h-0 overflow-auto overscroll-contain cursor-grab active:cursor-grabbing select-none"
                >
                    <div className="flex min-w-full min-h-full w-max" style={{ padding: pad }}>
                        <div className="m-auto flex items-start" style={{ width, gap: GAP }}>
                            {item.images.map((im) => (
                                <figure key={im.src} style={{ flex: `${im.width / im.height} 1 0`, minWidth: 0 }}>
                                    {im.label && <figcaption className="h-8 text-xs md:text-sm text-neutral-400">{im.label}</figcaption>}
                                    <img src={im.src} alt={im.alt} width={im.width} height={im.height} draggable={false} className="block w-full h-auto rounded-xl bg-neutral-800" style={im.radius ? { borderRadius: im.radius } : undefined} />
                                </figure>
                            ))}
                        </div>
                    </div>
                </div>
                {items.length > 1 && (
                    <div className="flex shrink-0 justify-center gap-3 px-4 py-3 border-t border-neutral-800">
                        <button type="button" className={`${BTN} px-5 text-sm`} disabled={index === 0} onClick={() => go(-1)}>← Anterior</button>
                        <button type="button" className={`${BTN} px-5 text-sm`} disabled={index === items.length - 1} onClick={() => go(1)}>Siguiente →</button>
                    </div>
                )}
            </div>
        </dialog>
    );
}

export function ViewerProvider({ children }: { children: ReactNode }) {
    const [state, setState] = useState<{ items: ViewItem[]; index: number } | null>(null);
    const open = useCallback<Open>((items, index = 0) => setState({ items, index }), []);
    return (
        <Ctx.Provider value={open}>
            {children}
            {state && <Viewer items={state.items} start={state.index} onClose={() => setState(null)} />}
        </Ctx.Provider>
    );
}
