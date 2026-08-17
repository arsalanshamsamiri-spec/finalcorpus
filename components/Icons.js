// A small, consistent line-icon set. All icons are 24×24, stroke-based, and
// inherit `currentColor` so the same glyph works in green, red or grey.
// Names map to the `icon` fields in lib/content.js.

const P = {
  // --- system / status -------------------------------------------------------
  offline: (
    <>
      <path d="M2.5 9.5a14 14 0 0 1 19 0" />
      <path d="M5.5 12.8a9.5 9.5 0 0 1 13 0" />
      <path d="M8.6 16a5 5 0 0 1 6.8 0" />
      <circle cx="12" cy="19.5" r="1" fill="currentColor" stroke="none" />
      <path d="M3 3l18 18" />
    </>
  ),
  solar: (
    <>
      <path d="M4 20 6.5 9h11L20 20z" />
      <path d="M5.2 15.5h13.6M7 12h10M10 9v11M14 9v11" />
      <path d="M12 2v2M6.2 4.2l1.4 1.4M17.8 4.2l-1.4 1.4" />
    </>
  ),
  uv: (
    <>
      <circle cx="12" cy="12" r="3.2" />
      <path d="M12 3.5v2.5M12 18v2.5M3.5 12H6M18 12h2.5M6 6l1.8 1.8M16.2 16.2 18 18M6 18l1.8-1.8M16.2 7.8 18 6" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3 4.5 6v5.5c0 4.6 3.2 8 7.5 9.5 4.3-1.5 7.5-4.9 7.5-9.5V6z" />
      <path d="m9 12 2 2 4-4.5" />
    </>
  ),
  lock: (
    <>
      <rect x="5" y="10.5" width="14" height="10" rx="2" />
      <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
      <circle cx="12" cy="15.5" r="1.2" fill="currentColor" stroke="none" />
    </>
  ),
  lockTight: (
    <>
      <rect x="4.5" y="10" width="15" height="11" rx="2" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3M9.5 15h5" />
    </>
  ),
  encrypt: (
    <>
      <rect x="4" y="9.5" width="16" height="11" rx="2" />
      <path d="M8 9.5V7a4 4 0 0 1 8 0v2.5" />
      <path d="M8.5 15h1M11.5 15h1M14.5 15h1" />
    </>
  ),
  air: (
    <>
      <path d="M3 8h9.5a2.5 2.5 0 1 0-2.4-3.2" />
      <path d="M3 12h14a2.7 2.7 0 1 1-2.6 3.5" />
      <path d="M3 16h8a2.2 2.2 0 1 1-2.1 2.9" />
    </>
  ),
  spray: (
    <>
      <path d="M8 21h6v-8.5a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2z" />
      <path d="M10 10.5V8h2v2.5M9 8h4M12 5.5V8" />
      <path d="M15.5 6.5 17 5M16.5 9h2M15.5 11.5l1.5 1.5" />
    </>
  ),
  check: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m8 12.5 2.6 2.5L16.5 9" />
    </>
  ),
  sensors: (
    <>
      <path d="M12 3v4M12 17v4M3 12h4M17 12h4" />
      <circle cx="12" cy="12" r="3.5" />
      <path d="M6.5 6.5 8 8M16 16l1.5 1.5M17.5 6.5 16 8M8 16l-1.5 1.5" />
    </>
  ),
  chip: (
    <>
      <rect x="6" y="6" width="12" height="12" rx="1.5" />
      <rect x="9.5" y="9.5" width="5" height="5" rx="0.8" />
      <path d="M9 3v3M12 3v3M15 3v3M9 18v3M12 18v3M15 18v3M3 9h3M3 12h3M3 15h3M18 9h3M18 12h3M18 15h3" />
    </>
  ),
  results: (
    <>
      <path d="M4 20V4h11l5 5v11z" />
      <path d="M15 4v5h5M8 13h8M8 16.5h5" />
    </>
  ),
  vault: (
    <>
      <rect x="3.5" y="4.5" width="17" height="15" rx="2" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none" />
      <path d="M12 8v1.5M12 14.5V16M8 12h1.5M14.5 12H16" />
    </>
  ),
  update: (
    <>
      <path d="M17.5 8.5A6.5 6.5 0 1 0 19 13" />
      <path d="M19 5v4h-4" />
      <path d="M12 8v4l2.5 1.5" />
    </>
  ),
  alert: (
    <>
      <path d="M12 3.5 21 19.5H3z" />
      <path d="M12 9.5v4.5M12 17v.5" />
    </>
  ),
  analytics: (
    <>
      <path d="M4 20h16" />
      <path d="M6 16v-4M10.5 16V8M15 16v-6M19.5 16V5" />
    </>
  ),
  wrench: (
    <>
      <path d="M14.5 3.5a5 5 0 0 0-5.7 6.7L3.5 15.5a1.5 1.5 0 0 0 0 2.1l2.9 2.9a1.5 1.5 0 0 0 2.1 0l5.3-5.3a5 5 0 0 0 6.7-5.7l-3.2 3.2-2.8-2.8z" />
    </>
  ),
  cloudOff: (
    <>
      <path d="M7 18h10a4 4 0 0 0 .8-7.9A6 6 0 0 0 6.4 9.2 4.5 4.5 0 0 0 7 18z" />
      <path d="M4 4l16 16" />
    </>
  ),
  // --- environments -----------------------------------------------------------
  jungle: (
    <>
      <path d="M12 21v-9" />
      <path d="M12 12c-3-1-5-3.5-5-7 3 0 5 2 5 5 0-3 2-5 5-5 0 3.5-2 6-5 7z" />
      <path d="M12 12c-2-1-3-3-3-5" />
      <path d="M5 21h14" />
    </>
  ),
  desert: (
    <>
      <circle cx="17" cy="7" r="3" />
      <path d="M2 19c3-3 5-3 8 0s5 3 8 0 2-2 4-2" />
      <path d="M2 15c3-3 6-3 9 0" />
    </>
  ),
  mountain: (
    <>
      <path d="M2 20 9 7l4 7 2-3 7 9z" />
      <path d="m7.5 10 1.5 2 1.5-2" />
      <path d="M17 4v3M15.5 5.5h3" />
    </>
  ),
  village: (
    <>
      <path d="M3 21V12l5-4 5 4v9" />
      <path d="M13 21v-6l4-3 4 3v6" />
      <path d="M7 21v-4h2v4M16 21v-3h2v3M3 21h18" />
    </>
  ),
  drop: (
    <>
      <path d="M12 3.5c3.5 4.6 6 8 6 11a6 6 0 0 1-12 0c0-3 2.5-6.4 6-11z" />
      <path d="M9 14.5a3 3 0 0 0 3 3" />
    </>
  ),
  // --- people & interaction ---------------------------------------------------
  noRead: (
    <>
      <path d="M4 5.5h6.5a2 2 0 0 1 2 2V19a2 2 0 0 0-2-2H4z" />
      <path d="M20 5.5h-6.5a2 2 0 0 0-2 2V19a2 2 0 0 1 2-2H20z" />
      <path d="M3 3l18 18" />
    </>
  ),
  voice: (
    <>
      <path d="M4 10v4h3l4 3.5v-11L7 10z" />
      <path d="M14.5 9.5a3.5 3.5 0 0 1 0 5M17 7a7 7 0 0 1 0 10" />
    </>
  ),
  speaker: (
    <>
      <path d="M4 10v4h3l4 3.5v-11L7 10z" />
      <path d="M14.5 9.5a3.5 3.5 0 0 1 0 5M17 7a7 7 0 0 1 0 10" />
    </>
  ),
  mic: (
    <>
      <rect x="9" y="3.5" width="6" height="11" rx="3" />
      <path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3M9 21h6" />
    </>
  ),
  pictures: (
    <>
      <rect x="3.5" y="5" width="17" height="14" rx="2" />
      <circle cx="9" cy="10" r="1.6" />
      <path d="m3.5 17 5-4 3 2.5 3.5-3.5 5.5 5" />
    </>
  ),
  oneStep: (
    <>
      <path d="M4 18h5v-4H4zM9.5 14h5v-4h-5zM15 10h5V6h-5z" />
      <path d="M6.5 14v-1M12 10V9M17.5 6V5" />
    </>
  ),
  touch: (
    <>
      <path d="M9 11.5V5.5a1.5 1.5 0 0 1 3 0V11" />
      <path d="M12 10.5a1.5 1.5 0 0 1 3 0V12a1.5 1.5 0 0 1 3 0v1a1.5 1.5 0 0 1 3 0v3.5A5 5 0 0 1 16 21h-2.5a5 5 0 0 1-4.1-2.2L6 14a1.4 1.4 0 0 1 2.2-1.7L9 13" />
    </>
  ),
  clinical: (
    <>
      <path d="M5 4h14v16H5z" />
      <path d="M12 8v8M8 12h8" />
    </>
  ),
  person: (
    <>
      <circle cx="12" cy="6.5" r="3" />
      <path d="M5.5 21a6.5 6.5 0 0 1 13 0" />
    </>
  ),
  footprints: (
    <>
      <path d="M8 13.5c-1.7 0-3-1.6-3-4V6c0-1.5 1.1-2.5 2.5-2.5S10 4.5 10 6v3.5c0 2.4-.7 4-2 4z" />
      <path d="M7 15h2.5v2.5a1.25 1.25 0 0 1-2.5 0z" />
      <path d="M16 20.5c1.7 0 3-1.6 3-4V13c0-1.5-1.1-2.5-2.5-2.5S14 11.5 14 13v3.5c0 2.4.7 4 2 4z" />
      <path d="M17 8.5h-2.5V6a1.25 1.25 0 0 1 2.5 0z" />
    </>
  ),
  forehead: (
    <>
      <circle cx="10" cy="8" r="4" />
      <path d="M4 21a6 6 0 0 1 12 0" />
      <path d="M17.5 8h3M18.5 5.5 20 4M18.5 10.5 20 12" />
    </>
  ),
  arm: (
    <>
      <path d="M3 13.5c2-3 4.5-4.5 8-4.5h4" />
      <path d="M11 9c0 3.5-2 6.5-6 8" />
      <rect x="14" y="6.5" width="7" height="5" rx="1.2" />
    </>
  ),
  finger: (
    <>
      <path d="M10 20.5V7.5a2 2 0 0 1 4 0v13" />
      <path d="M8 20.5h8" />
      <rect x="4" y="9" width="16" height="7" rx="1.5" strokeDasharray="2 2.5" />
    </>
  ),
  chest: (
    <>
      <path d="M12 3.5c-2 3-6 4-6 8.5a6 6 0 0 0 12 0c0-4.5-4-5.5-6-8.5z" />
      <circle cx="12" cy="12.5" r="2.5" />
    </>
  ),
  encourage: (
    <>
      <path d="M12 21s-7.5-4.6-7.5-10A4.5 4.5 0 0 1 12 8.5 4.5 4.5 0 0 1 19.5 11c0 5.4-7.5 10-7.5 10z" />
    </>
  ),
  camera: (
    <>
      <path d="M4 8h3l1.5-2.5h7L17 8h3v11H4z" />
      <circle cx="12" cy="13" r="3.2" />
    </>
  ),
  thermometer: (
    <>
      <path d="M10 14.5V5a2 2 0 0 1 4 0v9.5a3.5 3.5 0 1 1-4 0z" />
      <path d="M12 9v6" />
    </>
  ),
  heart: (
    <>
      <path d="M12 21s-7.5-4.6-7.5-10A4.5 4.5 0 0 1 12 8.5 4.5 4.5 0 0 1 19.5 11c0 5.4-7.5 10-7.5 10z" />
      <path d="M6 12h3l1.5-2.5 2 5 1.5-2.5H18" />
    </>
  ),
  cuff: (
    <>
      <path d="M4 9.5h11a3 3 0 0 1 0 6H4z" />
      <path d="M4 9.5v6M15 12.5h3.5a2 2 0 0 0 0-4v-1" />
    </>
  ),
  steth: (
    <>
      <path d="M6 3.5v6a4 4 0 0 0 8 0v-6" />
      <path d="M10 13.5v3a4 4 0 0 0 8 0v-2" />
      <circle cx="18" cy="12" r="2.2" />
    </>
  ),
  wound: (
    <>
      <path d="M12 3.5c3.5 4.6 6 8 6 11a6 6 0 0 1-12 0c0-3 2.5-6.4 6-11z" />
      <path d="M9.5 13.5h5M12 11v5" />
    </>
  ),
  thermal: (
    <>
      <rect x="3.5" y="5" width="17" height="14" rx="2" />
      <path d="M8 15c1-4 3-4 4 0s3 4 4 0" />
      <path d="M8 9h8" />
    </>
  ),
  scale: (
    <>
      <rect x="4" y="3.5" width="16" height="17" rx="2" />
      <path d="M8 8.5h8" />
      <path d="M12 8.5 10 12" />
      <path d="M8 16h8" />
    </>
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M3.5 12h17M12 3.5c3 3 3 14 0 17M12 3.5c-3 3-3 14 0 17" />
    </>
  ),
  hand: (
    <>
      <path d="M8 12V5.5a1.5 1.5 0 0 1 3 0V11" />
      <path d="M11 11V4.5a1.5 1.5 0 0 1 3 0V11" />
      <path d="M14 11V6a1.5 1.5 0 0 1 3 0v6.5A5.5 5.5 0 0 1 11.5 18h-.9a5.5 5.5 0 0 1-4.6-2.5l-2.4-3.7a1.4 1.4 0 0 1 2.3-1.6L8 12" />
    </>
  ),
  box: (
    <>
      <path d="M12 3 4 7v10l8 4 8-4V7z" />
      <path d="M4 7l8 4 8-4M12 11v10" />
    </>
  ),
  people: (
    <>
      <circle cx="9" cy="7.5" r="3" />
      <path d="M2.5 20a6.5 6.5 0 0 1 13 0" />
      <path d="M15.5 4.6a3 3 0 0 1 0 5.8M17 13.5a6.5 6.5 0 0 1 4.5 6.5" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </>
  ),
  hexkey: (
    <>
      <path d="M4 20 15 9" />
      <path d="M13 7l4 4 3-3-4-4z" />
      <path d="M2.5 21.5 4 20l1.5 1.5" />
    </>
  ),
  arrowRight: (
    <>
      <path d="M4 12h15" />
      <path d="m13 6 6 6-6 6" />
    </>
  ),
  arrowDown: (
    <>
      <path d="M12 4v15" />
      <path d="m6 13 6 6 6-6" />
    </>
  ),
  close: (
    <>
      <path d="M6 6l12 12M18 6 6 18" />
    </>
  ),
  menu: (
    <>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </>
  ),
  play: <path d="M8 5.5v13l10-6.5z" fill="currentColor" stroke="none" />,
  pause: (
    <>
      <path d="M8 5.5v13M16 5.5v13" strokeWidth="2.4" />
    </>
  ),
  send: (
    <>
      <path d="M4 12 20 4l-4 16-4-7z" />
      <path d="m12 13 8-9" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5.5M12 7.5v.5" />
    </>
  ),
  external: (
    <>
      <path d="M14 4h6v6M20 4l-9 9" />
      <path d="M19 13v6H5V5h6" />
    </>
  ),
  keyboard: (
    <>
      <rect x="3" y="6.5" width="18" height="11" rx="2" />
      <path d="M7 10h.5M10.5 10h.5M14 10h.5M17 10h.5M7 14h10" />
    </>
  ),
  battery: (
    <>
      <rect x="3" y="8" width="16" height="8" rx="1.5" />
      <path d="M19 10.5h2v3h-2" />
      <path d="M6 10.5v3M9 10.5v3M12 10.5v3" />
    </>
  ),
  home: (
    <>
      <path d="M4 11 12 4l8 7v9H4z" />
      <path d="M10 20v-6h4v6" />
    </>
  ),
  clinicPlus: (
    <>
      <path d="M4 20V9l8-5 8 5v11z" />
      <path d="M12 10.5v6M9 13.5h6" />
    </>
  ),
  siren: (
    <>
      <path d="M6 18v-5a6 6 0 0 1 12 0v5" />
      <path d="M4 18h16v2H4z" />
      <path d="M12 3.5v2M4.5 7l1.5 1M19.5 7l-1.5 1" />
    </>
  ),
  language: (
    <>
      <path d="M3 5h10M8 3v2M11 5c-.5 4-3 7-7 9" />
      <path d="M5.5 9c1 2.5 3.5 4.5 6.5 5" />
      <path d="m12 21 4.5-10 4.5 10M14 17h5" />
    </>
  ),
  play: <path d="M8 5.5v13l10-6.5z" />,
  plus: <path d="M12 5v14M5 12h14" />,
  arrows: (
    <>
      <path d="M20 12a8 8 0 0 1-14.5 4.6" />
      <path d="M4 12a8 8 0 0 1 14.5-4.6" />
      <path d="M4 20v-4h4M20 4v4h-4" />
    </>
  ),
  mail: (
    <>
      <rect x="3" y="5.5" width="18" height="13" rx="2" />
      <path d="m3.5 7 8.5 6 8.5-6" />
    </>
  ),
  mapPin: (
    <>
      <path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11z" />
      <circle cx="12" cy="10" r="2.3" />
    </>
  ),
  calendar: (
    <>
      <rect x="3.5" y="5" width="17" height="15" rx="2" />
      <path d="M3.5 9.5h17M8 3v4M16 3v4" />
    </>
  ),
};

export default function Icon({ name, className = "icon", title, ...rest }) {
  const body = P[name] || P.info;
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden={title ? undefined : "true"}
      role={title ? "img" : undefined}
      focusable="false"
      {...rest}
    >
      {title ? <title>{title}</title> : null}
      {body}
    </svg>
  );
}

export const ICON_NAMES = Object.keys(P);
