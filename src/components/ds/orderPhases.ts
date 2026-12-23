// Un pedido completo, animado. Estados, textos y colores salen de ActiveBookingCard.tsx de la app.
export type Scene = 'espera' | 'ruta' | 'pin' | 'pago' | 'lavado' | 'listo';
export const PHASES: { scene: Scene; title: string; text: string; color: string; done: number; ms: number }[] = [
    { scene: 'espera', title: 'Esperando a Tomás', text: 'El lavador debe aceptar el pedido', color: '#eab308', done: 0, ms: 2400 },
    { scene: 'ruta', title: 'Lavador en Camino', text: 'El lavador está en camino. Te pedirá el PIN al llegar.', color: '#3b82f6', done: 2, ms: 3400 },
    { scene: 'pin', title: 'Lavador en Camino', text: 'El lavador está en camino. Te pedirá el PIN al llegar.', color: '#3b82f6', done: 3, ms: 2800 },
    { scene: 'pago', title: '¡Identidad Verificada!', text: 'El lavador validó tu PIN. Podés pagar ahora o al terminar.', color: '#10b981', done: 4, ms: 2800 },
    { scene: 'lavado', title: 'Lavando tu Auto', text: 'Proceso de lavado', color: '#6366f1', done: 5, ms: 4400 },
    { scene: 'listo', title: '¡Lavado Finalizado!', text: 'Disfruta tu auto limpio', color: '#22c55e', done: 6, ms: 3000 },
];
export const STEP_ICONS = ['clock', 'check', 'nav', 'shield', 'card', 'drops'];
export const FONT = "'Lexend', system-ui, sans-serif";
export const ROUTE = 'M90 350 C 90 230, 210 300, 250 220 S 400 250, 430 160 S 520 120, 550 110';
export const FOAM = [[-120, -4, 24], [-78, -38, 30], [-28, -62, 34], [26, -60, 30], [70, -34, 32], [118, 2, 26], [-52, 6, 28], [6, 0, 34], [60, 14, 26]];
