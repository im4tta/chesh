/**
 * The app's own icons, on a 24 px grid. Controls are thick and rounded in one
 * colour; things a child can choose (home, game, prizes…) are little pictures.
 */
const icon = (children) =>
  function Icon() {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {children}
      </svg>
    );
  };
const INK = "#2a1a12";
const picture = (children) =>
  function Icon() {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke={INK} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {children}
      </svg>
    );
  };
const solid = { fill: "currentColor" };
const HEART = "M12 20.300C6.200 16.600 3 13.300 3 9.300 3 6.500 5.100 4.500 7.600 4.500c1.800 0 3.400 1 4.400 2.700 1-1.700 2.600-2.700 4.400-2.700C18.900 4.500 21 6.500 21 9.300c0 4-3.200 7.300-9 11z";

// Controls
export const Next = icon(<path d="M9 5.500l6.500 6.500L9 18.500" strokeWidth="4" />);
export const Back = icon(<path d="M15 5.500L8.500 12l6.500 6.500" strokeWidth="4" />);
export const Close = icon(<path d="M6.500 6.500l11 11M17.500 6.500l-11 11" strokeWidth="4" />);
export const Check = icon(<path d="M5 12.800l4.600 4.700L19 7.200" strokeWidth="4.200" />);
export const Play = icon(<path d="M8 5.800v12.400L18 12z" {...solid} strokeWidth="3.600" />);
export const Pause = icon(<path d="M8 6v12M16 6v12" strokeWidth="5" />);
export const Again = icon(<><path d="M18.800 13.500a7 7 0 11-1.700-6" /><path d="M18.600 3.500v4.700h-4.700" /></>);
export const Speaker = icon(<><path d="M4 10v4h3l4 3.500v-11L7 10z" {...solid} /><path d="M15 9.500a3.600 3.600 0 010 5M18 6.500a7.800 7.800 0 010 11" strokeWidth="2.600" /></>);
export const Heart = icon(<path d={HEART} strokeWidth="2.600" />);
export const HeartFull = icon(<><path d={HEART} {...solid} strokeWidth="2.600" /><path d="M7 8.800c.2-.8.700-1.200 1.400-1.300" stroke="#fff" strokeWidth="1.800" /></>);
export const Star = icon(<path d="M12 3.600l2.500 5.300 5.800.7-4.300 4 1.100 5.800L12 16.500l-5.100 2.900L8 13.600l-4.300-4 5.800-.7z" {...solid} strokeWidth="2.400" />);

// Little pictures
export const Home = picture(<>
  <path d="M5 10.500V19a1.500 1.500 0 001.500 1.500h11A1.500 1.500 0 0019 19v-8.500" fill="#fff4d6" />
  <path d="M2.800 11.300L10.700 4a2 2 0 012.600 0l7.900 7.300c.7.700-.1 1.900-1.100 1.500L12 7.500l-8.100 5.300c-1 .4-1.800-.8-1.100-1.500z" fill="#ff6a3d" />
  <path d="M9.800 20.500v-4a2.200 2.200 0 014.400 0v4z" fill="#38a3f5" />
</>);
export const Headphones = picture(<>
  <path d="M4.500 14v-2a7.500 7.500 0 0115 0v2" strokeWidth="4.200" /><path d="M4.500 14v-2a7.500 7.500 0 0115 0v2" stroke="#b983ff" strokeWidth="1.700" />
  <rect x="2.500" y="12.800" width="5.500" height="8" rx="2.500" fill="#ff5c9a" /><rect x="16" y="12.800" width="5.500" height="8" rx="2.500" fill="#ff5c9a" />
  <path d="M10.800 17.500v-3.600l3-.7v3.500" /><circle cx="10" cy="17.600" r=".9" fill={INK} /><circle cx="13" cy="16.800" r=".9" fill={INK} />
</>);
export const Trophy = picture(<>
  <path d="M6.500 5.500H3.300c0 3.500 1.500 5.700 4.500 6M17.500 5.500h3.200c0 3.500-1.500 5.700-4.500 6" />
  <path d="M10.500 14h3v4h-3z" fill="#f0a300" /><path d="M7.300 21.200c0-2 1.500-3.400 4.700-3.400s4.700 1.400 4.700 3.400z" fill="#8a5bff" />
  <path d="M6.500 3h11v5.500a5.500 5.500 0 01-11 0z" fill="#ffc93c" />
  <path d="M12 5.200l.9 1.900 2 .2-1.500 1.400.4 2L12 9.700l-1.800 1 .4-2-1.500-1.400 2-.2z" fill="#fff" stroke="none" />
</>);
export const Cards = picture(<>
  <rect x="3" y="5.500" width="10.500" height="14.500" rx="2.200" fill="#38a3f5" transform="rotate(-12 8 13)" />
  <rect x="9.500" y="4.500" width="11" height="15" rx="2.200" fill="#fff" transform="rotate(8 15 12)" />
  <path d="M15 14.800c-2-1.300-3-2.300-3-3.600 0-1.900 2.200-2.200 3-.7.800-1.500 3-1.200 3 .7 0 1.300-1 2.300-3 3.600z" fill="#ff4f6d" stroke="none" />
</>);
export const Pencil = picture(<>
  <path d="M4 20.500c3-2.200 5.500 1.600 8.500-.3 2-1.300 4.500-1.200 7.500.3" stroke="#38a3f5" strokeWidth="2" />
  <path d="M5.500 13.500L15.300 3.700a2 2 0 012.800 0l1.700 1.700a2 2 0 010 2.800L10 18l-5.500 1z" fill="#ffc93c" />
  <path d="M5.500 13.500L10 18l-5.500 1z" fill="#fff4d6" /><path d="M13.500 5.500l4.500 4.500 1.800-1.800a2 2 0 000-2.800l-1.700-1.700a2 2 0 00-2.800 0z" fill="#ff5c9a" />
</>);
export const Eye = picture(<>
  <path d="M12 7.200C9.800 5.400 6.800 4.800 3 5v13.200c3.800-.2 6.800.4 9 2.200 2.200-1.800 5.200-2.400 9-2.200V5c-3.800-.2-6.800.4-9 2.200z" fill="#fff" />
  <path d="M12 7.200v13.200" /><path d="M5.500 9c1.500 0 2.800.2 4 .7M5.500 12.500c1.500 0 2.800.2 4 .7" stroke="#38a3f5" /><path d="M18.500 9c-1.500 0-2.800.2-4 .7M18.500 12.500c-1.500 0-2.800.2-4 .7" stroke="#ff6a3d" />
</>);
export const Moon = picture(<><path d="M19.800 14.800A8.500 8.500 0 119.200 4.200a7 7 0 0010.600 10.600z" fill="#ffd34d" /><path d="M16.500 4l.6 1.400 1.400.6-1.400.6-.6 1.400-.6-1.400-1.400-.6 1.400-.6z" fill="#b983ff" strokeWidth="1" /></>);
export const Sun = picture(<><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.900 4.900L7 7M17 17l2.100 2.100M4.900 19.100L7 17M17 7l2.100-2.100" stroke="#ffb020" strokeWidth="2.400" /><circle cx="12" cy="12" r="5" fill="#ffd34d" /><path d="M10.300 11.300v.1M13.700 11.300v.1" strokeWidth="1.800" /><path d="M10.300 13.200c1 1 2.400 1 3.400 0" /></>);
export const Picture = picture(<><rect x="3" y="4.500" width="18" height="15" rx="3" fill="#8fd3ff" /><circle cx="8" cy="9" r="1.800" fill="#ffd34d" /><path d="M3.300 17.500L8.500 13l3.300 2.800 3.700-4.300 5.500 5.500c-.2 1.500-1.200 2.500-3 2.500H6c-1.500 0-2.500-.8-2.700-2z" fill="#3ecf7a" /></>);
export const Gear = picture(<><path d="M18.0 12.0L21.0 12.0M16.2 16.2L18.4 18.4M12.0 18.0L12.0 21.0M7.8 16.2L5.6 18.4M6.0 12.0L3.0 12.0M7.8 7.8L5.6 5.6M12.0 6.0L12.0 3.0M16.2 7.8L18.4 5.6" strokeWidth="5" /><path d="M18.0 12.0L21.0 12.0M16.2 16.2L18.4 18.4M12.0 18.0L12.0 21.0M7.8 16.2L5.6 18.4M6.0 12.0L3.0 12.0M7.8 7.8L5.6 5.6M12.0 6.0L12.0 3.0M16.2 7.8L18.4 5.6" stroke="#8fd3ff" strokeWidth="2.400" /><circle cx="12" cy="12" r="6.500" fill="#8fd3ff" /><circle cx="12" cy="12" r="2.600" fill="#fff" /></>);
export const Bell = picture(<><path d="M9.800 18.500a2.300 2.300 0 004.400 0z" fill="#ff6a3d" /><path d="M12 3a6 6 0 00-6 6v4.500L4 17c-.3.800.1 1.500 1 1.500h14c.9 0 1.300-.7 1-1.500l-2-3.500V9a6 6 0 00-6-6z" fill="#ffc93c" /><path d="M9.500 7.500c.5-.8 1.200-1.300 2-1.500" stroke="#fff" /></>);
export const Letters = picture(<><rect x="2.500" y="4.500" width="19" height="15" rx="4" fill="#3ecf7a" /><path d="M5.800 15.500l2.700-7 2.700 7M6.800 13.200h3.400M14 8.500v7h2.200a2 2 0 000-3.800H14h1.900a1.600 1.600 0 000-3.200z" stroke="#fff" strokeWidth="1.700" /></>);
