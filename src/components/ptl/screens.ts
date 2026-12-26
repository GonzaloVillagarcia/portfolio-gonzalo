// Pantallas de la identidad nueva (public/peditulavado/nueva). Cada una tiene su versión "-antes".
export type Device = 'celular' | 'computadora';
export type Role = 'publico' | 'cliente' | 'lavador' | 'admin';

export const ROLES: { id: Role; label: string }[] = [
    { id: 'cliente', label: 'Cliente' },
    { id: 'lavador', label: 'Lavador' },
    { id: 'admin', label: 'Administración' },
    { id: 'publico', label: 'Landing y públicas' },
];

const T: Record<string, string> = {
    'publico-landing': 'Landing', 'publico-ingreso': 'Ingreso', 'publico-tienda': 'Tienda', 'publico-sorteo': 'Sorteo', 'publico-legales': 'Términos',
    'cliente-mapa': 'Mapa', 'cliente-lista': 'Lista de lavadores', 'cliente-ficha': 'Ficha del lavador', 'cliente-reserva': 'Reserva',
    'cliente-esperando': 'Esperando respuesta', 'cliente-camino': 'En camino', 'cliente-pin': 'Identidad verificada', 'cliente-lavando': 'Lavando',
    'cliente-historial': 'Historial', 'cliente-planes': 'Planes de suscripción', 'cliente-mi-suscripcion': 'Mi suscripción', 'cliente-puntos': 'Puntos y referidos', 'cliente-perfil': 'Mi perfil',
    'lavador-alta': 'Primeros pasos', 'lavador-documentacion': 'Documentación', 'lavador-pedidos': 'Pedidos', 'lavador-agenda': 'Agenda', 'lavador-tarifario': 'Tarifario',
    'lavador-ingresos': 'Mis ingresos', 'lavador-historial': 'Mis lavados', 'lavador-suscripciones': 'Suscripciones', 'lavador-resenas': 'Mis reseñas', 'lavador-perfil': 'Perfil',
    'admin-dashboard': 'Dashboard', 'admin-operaciones': 'Operaciones', 'admin-cargar-pedido': 'Cargar pedido', 'admin-usuarios': 'Usuarios', 'admin-verificaciones': 'Verificaciones',
    'admin-soporte': 'Soporte', 'admin-finanzas': 'Finanzas', 'admin-efectivo': 'Cobros en efectivo', 'admin-suscripciones': 'Suscripciones', 'admin-comunicacion': 'Comunicación',
    'admin-tienda': 'Tienda', 'admin-puntos': 'Puntos y referidos', 'admin-sorteo': 'Sorteo de fin de año', 'admin-visitas': 'Visitas',
};
// Sin versión de computadora
const ONLY_PHONE = ['cliente-camino', 'cliente-esperando', 'cliente-ficha', 'cliente-lavando', 'cliente-lista', 'cliente-pin', 'cliente-reserva', 'lavador-agenda', 'lavador-pedidos'];

const DIR = '/peditulavado/nueva';
export const roleOf = (id: string) => id.split('-')[0] as Role;
export const titleOf = (id: string) => T[id];
export const screensOf = (device: Device, role?: Role) =>
    Object.keys(T).filter((id) => (!role || roleOf(id) === role) && (device === 'celular' || !ONLY_PHONE.includes(id)));

const ROLE_ALT: Record<Role, string> = { publico: 'pantalla pública', cliente: 'app del cliente', lavador: 'panel del lavador', admin: 'panel de administración' };

export function shot(id: string, device: Device, when: 'antes' | 'ahora') {
    const base = `${DIR}/${device}/${id}${when === 'antes' ? '-antes' : ''}`;
    const phone = device === 'celular';
    return {
        src: `${base}.webp`,
        mini: `${base}-mini.webp`,
        width: phone ? 780 : 1912,
        height: phone ? 1688 : 1191,
        // Redondeo proporcional: tapa las esquinas de la captura original
        radius: phone ? '11.5% / 5.4%' : '1.9% / 3.1%',
        label: when === 'antes' ? 'Antes' : 'Después',
        alt: `${T[id]}, ${ROLE_ALT[roleOf(id)]}, en ${device}, ${when === 'antes' ? 'con la primera identidad' : 'con la identidad nueva'}`,
    };
}

export const BEST: Record<Device, string[]> = {
    celular: ['publico-landing', 'cliente-lista', 'cliente-camino', 'lavador-pedidos', 'lavador-ingresos', 'lavador-tarifario'],
    computadora: ['publico-landing', 'cliente-mapa', 'admin-dashboard', 'admin-finanzas'],
};
