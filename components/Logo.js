// The mark: a pod front with its slanted solar roof and a lit status dot.
export default function Logo({ size = 28, className = "" }) {
  return (
    <svg
      viewBox="0 0 32 32"
      width={size}
      height={size}
      className={className}
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <path d="M8 11.5 24 8.5v18a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 8 26.5z" />
      <path d="M6 10.2 26 6.2" />
      <path d="M12 28V15.5h5V28" />
      <circle cx="20.5" cy="17" r="1.6" fill="var(--green)" stroke="none" />
    </svg>
  );
}
