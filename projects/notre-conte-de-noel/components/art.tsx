export function SnowSky({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 390 280" className={className} aria-hidden>
      <rect width="390" height="280" fill="#1C2740" />
      <circle cx="40" cy="36" r="2" fill="#F6EBD8" />
      <circle cx="120" cy="22" r="1.5" fill="#C4A35A" />
      <circle cx="210" cy="48" r="2" fill="#F6EBD8" />
      <circle cx="300" cy="18" r="1.5" fill="#F6EBD8" />
      <circle cx="350" cy="70" r="2" fill="#C4A35A" />
      <path d="M0 220 L70 120 L140 220 Z" fill="#1D3D32" />
      <path d="M250 230 L320 100 L390 230 Z" fill="#16382B" />
      <ellipse cx="195" cy="250" rx="160" ry="28" fill="#16382B" opacity="0.6" />
      <rect x="168" y="168" width="54" height="72" rx="4" fill="#F6EBD8" />
      <rect x="174" y="174" width="42" height="60" rx="2" fill="#8E2436" />
      <text x="195" y="210" textAnchor="middle" fill="#C4A35A" fontSize="11" fontFamily="serif">
        24.12
      </text>
    </svg>
  );
}

export function BookSpread() {
  return (
    <svg viewBox="0 0 360 200" className="w-full" aria-hidden>
      <rect width="360" height="200" rx="16" fill="#EFE2C9" />
      <path d="M180 20 L180 180" stroke="#C4A35A" strokeWidth="2" />
      <rect x="28" y="36" width="130" height="128" rx="4" fill="#FBF6EA" />
      <rect x="202" y="36" width="130" height="128" rx="4" fill="#FBF6EA" />
      <circle cx="90" cy="80" r="22" fill="#1D3D32" />
      <circle cx="118" cy="88" r="18" fill="#8E2436" />
      <rect x="214" y="52" width="100" height="8" rx="2" fill="#D9C7A5" />
      <rect x="214" y="70" width="86" height="8" rx="2" fill="#D9C7A5" />
      <rect x="214" y="88" width="94" height="8" rx="2" fill="#D9C7A5" />
    </svg>
  );
}

export function PhotoToFigure() {
  return (
    <div className="grid grid-cols-2 gap-3">
      <figure className="rounded-3xl border border-border bg-card p-3">
        <div className="flex h-40 items-center justify-center rounded-2xl bg-muted text-sm text-muted-foreground">
          Photo que vous envoyez
        </div>
        <figcaption className="mt-2 text-center text-xs text-muted-foreground">Reste privée</figcaption>
      </figure>
      <figure className="rounded-3xl border border-border bg-card p-3">
        <svg viewBox="0 0 160 160" className="h-40 w-full">
          <rect width="160" height="160" rx="16" fill="#1C2740" />
          <circle cx="80" cy="62" r="28" fill="#F6EBD8" />
          <ellipse cx="80" cy="128" rx="40" ry="28" fill="#8E2436" />
          <path d="M52 58 Q80 20 108 58" fill="#1D3D32" />
        </svg>
        <figcaption className="mt-2 text-center text-xs text-muted-foreground">Figure de conte</figcaption>
      </figure>
    </div>
  );
}
