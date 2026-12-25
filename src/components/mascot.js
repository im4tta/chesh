/** ដំរី, the elephant in a red krama who keeps children company. */
export function Mascot({ mood = "hello", size = 120 }) {
  const happy = mood === "happy";
  return (
    <svg className={`mascot mascot-${mood}`} width={size} height={size} viewBox="0 0 160 160" aria-hidden="true">
      <defs>
        <pattern id="krama" width="12" height="12" patternUnits="userSpaceOnUse">
          <rect width="12" height="12" fill="#fff" />
          <rect width="6" height="12" fill="#d7263d" opacity=".55" />
          <rect width="12" height="6" fill="#d7263d" opacity=".55" />
        </pattern>
      </defs>
      <g className="ear-left"><ellipse cx="33" cy="70" rx="29" ry="35" fill="#7fa3c7" /><ellipse cx="36" cy="72" rx="18" ry="24" fill="#f6b6c6" /></g>
      <g className="ear-right"><ellipse cx="127" cy="70" rx="29" ry="35" fill="#7fa3c7" /><ellipse cx="124" cy="72" rx="18" ry="24" fill="#f6b6c6" /></g>
      <path d="M44 122q36 26 72 0l8 20q-44 26-88 0z" fill="url(#krama)" stroke="#b31b30" strokeWidth="2" />
      <ellipse cx="80" cy="72" rx="45" ry="48" fill="#9cbcdb" />
      <path d="M80 26q-7-10-2-16M84 27q0-9 7-13" stroke="#5f84a9" strokeWidth="4" strokeLinecap="round" fill="none" />
      <circle cx="54" cy="88" r="8" fill="#f6a5b8" opacity=".75" />
      <circle cx="106" cy="88" r="8" fill="#f6a5b8" opacity=".75" />
      {happy ? (
        <path d="M52 70q8-11 16 0M92 70q8-11 16 0" stroke="#1b2a4e" strokeWidth="5" strokeLinecap="round" fill="none" />
      ) : (
        <g className="eyes" fill="#1b2a4e"><circle cx="60" cy="68" r="6.500" /><circle cx="100" cy="68" r="6.500" /><circle cx="62.500" cy="65.500" r="2" fill="#fff" /><circle cx="102.500" cy="65.500" r="2" fill="#fff" /></g>
      )}
      <path d="M80 82q-2 26 4 34 9 11 20 2" stroke="#9cbcdb" strokeWidth="21" strokeLinecap="round" fill="none" />
      <path d="M72 94h15M73 105h16" stroke="#7fa3c7" strokeWidth="3" strokeLinecap="round" />
      <path d="M60 104q-3 12 5 17M103 100q2 4 1 7" stroke="#fffdf5" strokeWidth="7" strokeLinecap="round" fill="none" />
    </svg>
  );
}
