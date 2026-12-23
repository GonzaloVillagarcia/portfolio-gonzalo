import { FONT } from './orderPhases';

export const Car = () => (
    <g>
        <path d="M-150 34 C-150 6 -132 -2 -104 -6 L-62 -48 C-54 -56 -44 -60 -32 -60 H34 C48 -60 58 -56 67 -47 L106 -8 C136 -4 152 6 152 30 V44 C152 52 147 56 140 56 H-138 C-146 56 -150 52 -150 44 Z" fill="#2563eb" />
        <path d="M-78 -8 L-46 -40 C-42 -44 -38 -45 -32 -45 H-4 V-8 Z M10 -45 H32 C40 -45 46 -43 51 -38 L82 -8 H10 Z" fill="#050814" />
        <circle cx="-86" cy="56" r="28" fill="#0f172a" stroke="#050814" strokeWidth="8" /><circle cx="-86" cy="56" r="10" fill="#94a3b8" />
        <circle cx="90" cy="56" r="28" fill="#0f172a" stroke="#050814" strokeWidth="8" /><circle cx="90" cy="56" r="10" fill="#94a3b8" />
        <rect x="134" y="14" width="16" height="10" rx="5" fill="#fde68a" />
    </g>
);
export const Avatar = () => (
    <g>
        <circle r="30" fill="#0f766e" stroke="#ffffff" strokeWidth="4" />
        <text textAnchor="middle" y="9" fill="#ffffff" fontFamily={FONT} fontWeight={700} fontSize={26}>T</text>
    </g>
);

