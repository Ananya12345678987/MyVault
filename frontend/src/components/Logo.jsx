// Original MyVault logo: a vault door (dial + keyhole) inside a square frame.
// Uses currentColor, so it follows whatever text colour you give it
// (e.g. className="text-vault-green").

export function LogoMark({ size = 36, className = "" }) {
  return (
    <svg
      viewBox="0 0 48 48"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="square"
      className={className}
      role="img"
      aria-label="MyVault logo"
    >
      {/* door frame */}
      <rect x="2" y="2" width="44" height="44" />

      {/* dial */}
      <circle cx="24" cy="24" r="13" />

      {/* dial ticks */}
      {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
        <line
          key={angle}
          x1="24"
          y1="7.5"
          x2="24"
          y2="10.5"
          strokeWidth="1.5"
          transform={`rotate(${angle} 24 24)`}
        />
      ))}

      {/* keyhole */}
      <circle cx="24" cy="21.5" r="3.2" fill="currentColor" stroke="none" />
      <path d="M22.3 23.8h3.4l1.4 7.2h-6.2z" fill="currentColor" stroke="none" />
    </svg>
  );
}

export default function Logo({ size = 36, showText = true, className = "" }) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <LogoMark size={size} className="text-vault-green" />
      {showText && (
        <div>
          <p className="font-heading text-lg font-semibold leading-none tracking-tight">
            My<span className="text-vault-green">Vault</span>
          </p>
          <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.2em] text-text-muted">
            PRIVATE STORAGE
          </p>
        </div>
      )}
    </div>
  );
}