// A line drawing of the pod, used as the loading state for the 3D hero and as
// a no-WebGL fallback. Same proportions as the 3D model.
export default function PodOutline({ className = "", status = "available" }) {
  const color = status === "occupied" ? "var(--red)" : "var(--green)";
  return (
    <svg viewBox="0 0 320 420" className={className} aria-hidden="true" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1.2" strokeLinejoin="round">
      {/* ground */}
      <ellipse cx="160" cy="392" rx="120" ry="16" stroke="rgba(255,255,255,0.12)" />
      {/* solar panel */}
      <path d="M92 60 218 40l30 26-126 20z" stroke="rgba(255,255,255,0.5)" />
      <path d="M92 60l30 26M155 50l30 26M187 45l30 26M112 74l112-18M104 67l112-18" stroke="rgba(255,255,255,0.18)" />
      {/* roof cap */}
      <path d="M86 92h150l26 20H112z" />
      {/* body */}
      <path d="M86 92v270h150V92M236 92l26 20v270l-26-20M86 362l26 20h150" />
      {/* door */}
      <rect x="104" y="118" width="86" height="230" rx="3" />
      <rect x="116" y="140" width="62" height="110" rx="2" stroke="rgba(255,255,255,0.22)" />
      <path d="M180 250v34" />
      {/* status panel */}
      <rect x="203" y="170" width="24" height="34" rx="2" stroke={color} strokeWidth="1.5" />
      <circle cx="215" cy="181" r="3.5" fill={color} stroke="none" />
      <rect x="211" y="186" width="8" height="12" rx="3" fill={color} stroke="none" />
      {/* base light */}
      <path d="M86 358h150" stroke={color} strokeWidth="3" strokeLinecap="round" opacity="0.9" />
      <path d="M236 358l26-20" stroke={color} strokeWidth="3" strokeLinecap="round" opacity="0.6" />
    </svg>
  );
}
