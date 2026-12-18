// Gold divider inspired by manuscript borders: hairlines, a lozenge and an eight-point star.
export default function Ornament({ className = "" }) {
  return (
    <div className={`ornament ${className}`} aria-hidden="true">
      <span className="ornament-line" />
      <svg width="86" height="18" viewBox="0 0 86 18" fill="none" stroke="currentColor" strokeWidth="1.2">
        <path d="M2 9h22M62 9h22" />
        <path d="M24 9l5-5 5 5-5 5z" />
        <path d="M52 9l5-5 5 5-5 5z" />
        <rect x="37.5" y="3.5" width="11" height="11" />
        <rect x="37.5" y="3.5" width="11" height="11" transform="rotate(45 43 9)" />
        <circle cx="43" cy="9" r="1.4" fill="currentColor" stroke="none" />
      </svg>
      <span className="ornament-line" />
    </div>
  );
}
