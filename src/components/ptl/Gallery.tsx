import { useState } from 'react';
import { BEST, ROLES, screensOf, shot, titleOf, type Device, type Role } from './screens';
import { Choice, More, Rise } from './ui';
import { useViewer, type ViewItem } from './Viewer';

const DEVICES: { id: Device; label: string }[] = [{ id: 'celular', label: 'Celular' }, { id: 'computadora', label: 'Computadora' }];

const pairOf = (id: string, d: Device): ViewItem => ({ title: `${titleOf(id)}, antes y después`, images: [shot(id, d, 'antes'), shot(id, d, 'ahora')] });
const LONG: Record<Device, ViewItem> = {
    celular: { title: 'Landing completa, antes y después', images: [{ src: '/peditulavado/nueva/celular/publico-landing-completa-antes.webp', width: 690, height: 12770, label: 'Antes', alt: 'Landing completa en celular con la primera identidad' }, { src: '/peditulavado/nueva/celular/publico-landing-completa.webp', width: 780, height: 9180, label: 'Después', alt: 'Landing completa en celular con la identidad nueva' }] },
    computadora: { title: 'Landing completa, antes y después', images: [{ src: '/peditulavado/nueva/computadora/publico-landing-completa-antes.webp', width: 1290, height: 6310, label: 'Antes', alt: 'Landing completa en computadora con la primera identidad' }, { src: '/peditulavado/nueva/computadora/publico-landing-completa.webp', width: 1912, height: 7223, label: 'Después', alt: 'Landing completa en computadora con la identidad nueva' }] },
};

function Shot({ id, device, when }: { id: string; device: Device; when: 'antes' | 'ahora' }) {
    const s = shot(id, device, when);
    return (
        <img
            src={s.mini}
            srcSet={`${s.mini} ${device === 'celular' ? 420 : 820}w, ${s.src} ${device === 'celular' ? 780 : 1912}w`}
            sizes={device === 'celular' ? '(min-width: 1024px) 170px, (min-width: 768px) 160px, 44vw' : '(min-width: 1024px) 560px, 92vw'}
            alt={s.alt}
            width={s.width}
            height={s.height}
            loading="lazy"
            decoding="async"
            className="block w-full h-auto object-cover"
            style={{ borderRadius: s.radius, aspectRatio: `${s.width} / ${s.height}` }}
        />
    );
}

const FOCUS = 'block w-full text-left outline-none rounded-2xl focus-visible:ring-2 focus-visible:ring-[#9FD592] focus-visible:ring-offset-4 focus-visible:ring-offset-[#0a0a0a]';

export function BeforeAfter() {
    const open = useViewer();
    const [device, setDevice] = useState<Device>('celular');
    const [all, setAll] = useState(false);
    const best = BEST[device];
    const ids = all ? [...best, ...screensOf(device).filter((id) => !best.includes(id))] : best;
    const items = [...ids.map((id) => pairOf(id, device)), LONG[device]];
    const phone = device === 'celular';

    return (
        <div>
            <div className="mb-10"><Choice label="Dispositivo" value={device} onChange={(d) => { setDevice(d); setAll(false); }} options={DEVICES} /></div>
            <ul className={phone ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-14' : 'space-y-14'}>
                {ids.map((id, i) => (
                    <li key={id}>
                        <Rise>
                            <h3 className="mb-4 text-xl font-light text-neutral-100">{titleOf(id)}{all && <span className="text-neutral-500"> · {ROLES.find((r) => id.startsWith(r.id))?.label}</span>}</h3>
                            <button type="button" onClick={() => open(items, i)} aria-label={`Ampliar ${titleOf(id)}, antes y después`} className={`${FOCUS} group`}>
                                <span className={`grid gap-3 md:gap-4 ${phone ? 'grid-cols-2' : 'grid-cols-1 md:grid-cols-2'}`}>
                                    {(['antes', 'ahora'] as const).map((w) => (
                                        <span key={w} className="block min-w-0">
                                            <span className={`block mb-2 text-sm ${w === 'ahora' ? 'text-[#9FD592]' : 'text-neutral-500'}`}>{w === 'ahora' ? 'Después' : 'Antes'}</span>
                                            <Shot id={id} device={device} when={w} />
                                        </span>
                                    ))}
                                </span>
                            </button>
                        </Rise>
                    </li>
                ))}
            </ul>
            <div className="mt-12 flex flex-wrap justify-center gap-3">
                <More expanded={all} onClick={() => setAll(!all)}>{all ? 'Ver menos' : `Ver las ${screensOf(device).length} pantallas`}</More>
                <More onClick={() => open([LONG[device]])}>Ver la landing completa</More>
            </div>
        </div>
    );
}

export function NewIdentity() {
    const open = useViewer();
    const [device, setDevice] = useState<Device>('celular');
    const [role, setRole] = useState<Role>('cliente');
    const ids = screensOf(device, role);
    const phone = device === 'celular';
    const items: ViewItem[] = ids.map((id) => ({ title: titleOf(id), images: [{ ...shot(id, device, 'ahora'), label: undefined }] }));

    return (
        <div>
            <div className="flex flex-col lg:flex-row lg:justify-between gap-4 mb-10">
                <Choice label="Parte de la app" value={role} onChange={setRole} options={ROLES} />
                <div className="flex"><Choice label="Dispositivo" value={device} onChange={setDevice} options={DEVICES} /></div>
            </div>
            <ul key={`${device}-${role}`} className={phone ? 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-x-4 md:gap-x-6 gap-y-10' : 'grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-10'}>
                {ids.map((id, i) => (
                    <li key={id} className="min-w-0">
                        <button type="button" onClick={() => open(items, i)} aria-label={`Ampliar ${titleOf(id)}`} className={FOCUS}>
                            <Shot id={id} device={device} when="ahora" />
                            <span className="block mt-3 text-sm text-neutral-400">{titleOf(id)}</span>
                        </button>
                    </li>
                ))}
            </ul>
        </div>
    );
}

