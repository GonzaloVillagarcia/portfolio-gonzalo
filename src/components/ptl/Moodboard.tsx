import type { CSSProperties, ReactNode } from 'react';

const DIR = '/peditulavado/nueva/proceso';
const FONT = { fontFamily: "'Lexend', system-ui, sans-serif" };
const glow = (rgb: string): CSSProperties => ({ background: `radial-gradient(90% 90% at 88% 4%, rgb(${rgb} / .62), rgb(${rgb} / .16) 48%, transparent 74%), #0D0E11` });

function Tile({ className = '', style, children }: { className?: string; style?: CSSProperties; children?: ReactNode }) {
    return <div className={`relative overflow-hidden rounded-[20px] md:rounded-[28px] ${className}`} style={style}>{children}</div>;
}
const Photo = ({ src, alt, className, img = 'object-center' }: { src: string; alt: string; className: string; img?: string }) => (
    <Tile className={className}><img src={`${DIR}/${src}.webp`} alt={alt} loading="lazy" className={`absolute inset-0 w-full h-full object-cover ${img}`} /></Tile>
);

// La misma lámina de la carpeta, armada con piezas sueltas para que se lea también en el celular
export default function Moodboard() {
    return (
        <div className="rounded-3xl bg-[#ECEDF1] text-[#0D0E11] p-3 sm:p-5 md:p-8" style={FONT}>
            <div className="grid grid-cols-2 md:grid-cols-12 auto-rows-[88px] sm:auto-rows-[120px] md:auto-rows-[64px] lg:auto-rows-[76px] gap-2 md:gap-2.5">
                <Tile className="col-span-2 row-span-3 md:col-span-4 md:row-span-6" style={glow('31 107 255')}>
                    <img src={`${DIR}/gota.webp`} alt="La gota de Pedí Tu Lavado en 3D, con burbujas" loading="lazy" className="absolute left-1/2 top-1/2 h-[118%] md:h-auto md:w-[104%] max-w-none -translate-x-1/2 -translate-y-1/2" />
                </Tile>
                <Photo src="espuma" alt="Auto cubierto de espuma durante un lavado" className="col-span-2 row-span-3 md:col-span-4 md:row-span-4" img="object-[92%_62%] scale-[1.65] origin-[92%_62%]" />
                <Tile className="bg-white col-span-2 row-span-2 md:col-span-4 md:row-span-3 p-5 lg:p-7">
                    <p className="font-light tracking-[-0.055em] leading-[.98] text-[38px] sm:text-[52px] md:text-[32px] lg:text-[44px]">Tu auto impecable, <b className="font-semibold">sin moverte.</b></p>
                </Tile>
                <Tile className="bg-[#0D0E11] text-white col-span-2 row-span-2 md:col-span-4 md:row-span-3 p-5 lg:p-7 flex flex-col justify-between">
                    <p className="text-sm lg:text-base">Los datos importantes se leen de lejos</p>
                    <p className="font-semibold tracking-[-0.06em] leading-[.9] text-[88px] md:text-[72px] lg:text-[104px]">4821</p>
                </Tile>
                <Tile className="bg-[#1F6BFF] text-white row-span-2 md:col-span-2 p-5 flex items-center"><p className="font-light tracking-[-0.06em] leading-none text-[76px] md:text-[56px] lg:text-[80px]">Aa</p></Tile>
                <Tile className="bg-white row-span-2 md:col-span-2 p-4 lg:p-5"><p className="text-sm md:text-[13px] lg:text-[15px] leading-snug">Lexend, fina para hablar y pesada para los números</p></Tile>
                <Photo src="pintura" alt="Reflejos en la pintura de un auto recién pulido" className="row-span-3 md:col-span-3 md:row-span-4" />
                <Tile className="col-span-2 row-span-1 max-md:order-1 md:col-span-5 lg:col-span-4 md:row-span-2 bg-white flex">
                    <span className="flex-[3] bg-[#ECEDF1] border-[6px] border-white" /><span className="flex-[3] bg-[#0D0E11]" /><span className="flex-[2] bg-[#1F6BFF]" /><span className="flex-1 bg-[#D6006C]" />
                    <span className="sr-only">Los cuatro colores: gris claro, negro, azul y rosa</span>
                </Tile>
                <Photo src="historia" alt="Historia para redes con un servicio de limpieza de tapizados" className="row-span-3 md:col-span-2 md:row-span-4 max-lg:!hidden" img="object-top" />
                <Photo src="optica" alt="Frente de un auto azul con la óptica pulida" className="row-span-3 md:col-span-4 lg:col-span-3 md:row-span-4" />
                <Tile className="bg-white col-span-2 row-span-2 max-md:order-1 md:col-start-4 md:col-span-5 lg:col-span-4 md:row-span-2 flex items-center justify-center">
                    <img src={`${DIR}/auto.webp`} alt="Auto de la categoría Auto, recortado" loading="lazy" className="w-[72%] sm:w-auto sm:h-[86%] md:h-[94%] object-contain" />
                </Tile>
                <Tile className="bg-[#0D0E11] text-white col-span-2 row-span-2 max-md:order-1 md:col-span-4 md:row-span-3 p-5 lg:p-7 flex flex-col justify-between gap-4">
                    <svg viewBox="0 0 500 40" aria-hidden className="w-full"><path d="M10 20H490" stroke="#fff" strokeWidth="26" strokeDasharray="62 36" /></svg>
                    <p className="text-sm lg:text-base leading-snug">Los cortes de la gota son la línea de la calle: el lavado va hasta tu casa</p>
                </Tile>
                <Photo src="tapizado" alt="Asiento de cuero después de una limpieza" className="col-span-2 row-span-2 max-md:order-1 md:col-span-4 md:row-span-3" />
                <Tile className="text-white col-span-2 row-span-2 max-md:order-1 md:col-span-4 md:row-span-3 p-5 lg:p-7 flex flex-col justify-between" style={glow('214 0 108')}>
                    <p className="text-sm lg:text-base">Mismo sistema, otra luz: rosa para el lavador</p>
                    <p className="font-semibold tracking-[-0.06em] leading-[.9] text-[64px] md:text-[42px] lg:text-[70px]">$88.000</p>
                </Tile>
            </div>
        </div>
    );
}
