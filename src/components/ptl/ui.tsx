import { motion, useReducedMotion } from 'framer-motion';
import type { ReactNode } from 'react';

const OUT = [0.16, 1, 0.3, 1] as const;

// Sube unos píxeles al entrar en pantalla. No arranca transparente: si se baja rápido, nunca se ve vacío.
export function Rise({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
    const reduce = useReducedMotion();
    return (
        <motion.div className={className} initial={reduce ? false : { y: 28 }} whileInView={{ y: 0 }} viewport={{ once: true, margin: '0px 0px -40px 0px' }} transition={{ duration: 0.7, ease: OUT, delay }}>
            {children}
        </motion.div>
    );
}

export function Part({ id, n, title, lead, children }: { id: string; n: number; title: string; lead?: ReactNode; children: ReactNode }) {
    return (
        <section id={id} aria-labelledby={`${id}-t`} className="w-full max-w-6xl scroll-mt-36 border-t border-neutral-900 pt-16 md:pt-24 pb-24 md:pb-36 relative z-10">
            <Rise className="mb-12 md:mb-16">
                <span className="block text-sm text-[#9FD592] font-medium mb-5">{n} de 8</span>
                <h2 id={`${id}-t`} className="text-4xl md:text-6xl font-light tracking-tighter leading-[1] text-neutral-50 text-balance">{title}</h2>
                {lead && <div className="mt-6 max-w-2xl text-base md:text-lg text-neutral-400 font-light leading-relaxed space-y-4">{lead}</div>}
            </Rise>
            {children}
        </section>
    );
}

export function Choice<T extends string>({ label, options, value, onChange }: { label: string; options: { id: T; label: string }[]; value: T; onChange: (id: T) => void }) {
    return (
        <div role="group" aria-label={label} className="flex w-fit max-w-full gap-1 overflow-x-auto rounded-full border border-neutral-800 bg-neutral-950 p-1" style={{ scrollbarWidth: 'none' }}>
            {options.map((o) => (
                <button
                    key={o.id}
                    type="button"
                    aria-pressed={value === o.id}
                    onClick={() => onChange(o.id)}
                    className={`shrink-0 min-h-11 px-4 md:px-5 rounded-full text-sm whitespace-nowrap transition-colors outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#9FD592] ${value === o.id ? 'bg-[#9FD592] text-[#0a0a0a] font-medium' : 'text-neutral-400 hover:text-neutral-100'}`}
                >
                    {o.label}
                </button>
            ))}
        </div>
    );
}

export function More({ children, onClick, expanded }: { children: ReactNode; onClick: () => void; expanded?: boolean }) {
    return (
        <button
            type="button"
            onClick={onClick}
            aria-expanded={expanded}
            className="inline-flex items-center justify-center min-h-12 px-7 py-3 rounded-full border border-[#9FD592]/60 text-sm text-neutral-200 hover:bg-[#9FD592] hover:text-[#0a0a0a] transition-colors duration-300 outline-none focus-visible:ring-2 focus-visible:ring-[#9FD592]"
        >
            {children}
        </button>
    );
}
