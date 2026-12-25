const Icon = ({ children, size = 28 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
);

export const Speaker = (p) => <Icon {...p}><path d="M4 9.5v5h3.5L12 19V5L7.5 9.5z" fill="currentColor" /><path d="M15.5 9a4 4 0 0 1 0 6M18 6.2a8 8 0 0 1 0 11.6" /></Icon>;
export const Back = (p) => <Icon {...p}><path d="M15 5l-7 7 7 7" /></Icon>;
export const Next = (p) => <Icon {...p}><path d="M9 5l7 7-7 7" /></Icon>;
export const Play = (p) => <Icon {...p}><path d="M8 5.5v13l10.5-6.5z" fill="currentColor" /></Icon>;
export const Stop = (p) => <Icon {...p}><rect x="7" y="7" width="10" height="10" rx="1.5" fill="currentColor" /></Icon>;
export const Pencil = (p) => <Icon {...p}><path d="M4 20l1.2-4.6L16.4 4.2a1.7 1.7 0 0 1 2.4 0l1 1a1.7 1.7 0 0 1 0 2.4L8.6 18.8z" /><path d="M14 6.6l3.4 3.4" /></Icon>;
export const Again = (p) => <Icon {...p}><path d="M5 12a7 7 0 1 0 2.2-5.1" /><path d="M4.5 4v4h4" /></Icon>;
export const Check = (p) => <Icon {...p}><path d="M5 12.5l4.5 4.5L19 7.5" /></Icon>;
export const Home = (p) => <Icon {...p}><path d="M4 11.5L12 5l8 6.5" /><path d="M6.5 10v9h11v-9" /></Icon>;
export const Star = ({ size = 28, on = true }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4L2.8 9.5l6.4-.8z" fill={on ? "#ffb703" : "#dbe4ee"} stroke={on ? "#d48a00" : "#c3d0de"} strokeWidth="1.4" strokeLinejoin="round" />
  </svg>
);
export const Flame = ({ size = 22 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-4 2.500-7 1.500 1 2 2 2.200 3C12 8 12.500 5 12 2z" fill="#ff7a1a" />
    <path d="M12 12c.500 2 2.500 2.700 2.500 5a2.500 2.500 0 0 1-5 0c0-2 2-3 2.500-5z" fill="#ffd34d" />
  </svg>
);
