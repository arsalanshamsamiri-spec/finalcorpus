// The pod's exterior indicator, as a small UI motif: green = AVAILABLE,
// red = OCCUPIED. Reused in the nav, hero, privacy flow, model page, footer.
export default function StatusPill({ status = "available", label, className = "" }) {
  const tone = status === "occupied" ? "red" : status === "cleaning" ? "amber" : status === "off" ? "" : "green";
  const text =
    label ||
    (status === "occupied" ? "Occupied" : status === "cleaning" ? "Sanitizing" : status === "off" ? "Offline" : "Available");
  return (
    <span className={`pill ${tone ? `pill--${tone}` : ""} ${className}`} role="status" aria-label={`Pod status: ${text}`}>
      <i aria-hidden="true" />
      {text}
    </span>
  );
}
