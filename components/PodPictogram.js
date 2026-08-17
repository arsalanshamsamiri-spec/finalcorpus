// A small front-view pictogram of the pod: door, smart glass, status panel and
// base light. Status drives the colour (green available / red occupied /
// amber sanitizing); `door` opens the door; `glass` = 1 is opaque privacy.
export default function PodPictogram({ status = "available", door = 0, glass = 1, size = 96, className = "" }) {
  const color = status === "occupied" ? "var(--red)" : status === "cleaning" ? "var(--amber)" : "var(--green)";
  const doorX = 22 + door * 18; // door swings (represented as a slide) when opening
  return (
    <svg viewBox="0 0 80 132" width={size} height={size * 1.65} className={className} aria-hidden="true">
      {/* solar roof */}
      <path d="M8 18 72 12v8H8z" fill="#0f1e3a" stroke="rgba(255,255,255,0.25)" strokeWidth="1" />
      <path d="M12 26h56v6H12z" fill="#1d2226" />
      {/* body */}
      <rect x="10" y="30" width="60" height="92" rx="3" fill="#1c2124" stroke="rgba(255,255,255,0.14)" />
      {/* door opening */}
      <rect x="20" y="36" width="30" height="82" fill="#0a0d0f" />
      {/* door leaf */}
      <g style={{ transform: `translateX(${door * 6}px)`, transition: "transform 0.5s var(--ease)" }}>
        <rect x={20} y="36" width="30" height="82" fill="#22282c" stroke="rgba(255,255,255,0.18)" />
        <rect x="26" y="46" width="18" height="40" fill={glass > 0.5 ? "#39424a" : "#7ea6b0"} opacity={glass > 0.5 ? 1 : 0.5} />
        <rect x="45" y="70" width="2" height="12" fill="#0a0d0f" />
      </g>
      {/* status panel */}
      <rect x="55" y="54" width="10" height="16" rx="1.5" fill="#0b0e10" stroke={color} strokeWidth="1.2" />
      {status === "occupied" ? (
        <g stroke={color} strokeWidth="1.6" fill="none">
          <circle cx="60" cy="62" r="3.2" />
          <path d="M57.8 62h4.4" />
        </g>
      ) : (
        <g fill={color}>
          <circle cx="60" cy="59.5" r="1.6" />
          <rect x="58.2" y="61.6" width="3.6" height="4.5" rx="1" />
        </g>
      )}
      {/* base light */}
      <rect x="9" y="122" width="62" height="3" rx="1.5" fill={color} opacity="0.9" />
      <rect x="9" y="120" width="62" height="7" rx="2" fill={color} opacity="0.18" />
      {/* hidden: sanitizing glow inside */}
      {status === "cleaning" ? <rect x="20" y="36" width="30" height="82" fill={color} opacity="0.12" /> : null}
    </svg>
  );
}
