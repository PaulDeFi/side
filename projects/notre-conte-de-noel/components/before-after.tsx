"use client";

import { useState } from "react";

/** Curseur avant/après : la photo à gauche, les personnages 3D à droite. */
export function BeforeAfter({
  before,
  after,
  alt,
}: {
  before: string;
  after: string;
  alt: string;
}) {
  const [pos, setPos] = useState(50);
  return (
    <div
      className="relative aspect-[3/4] w-full select-none overflow-hidden rounded-[32px] shadow-xl"
      data-testid="before-after"
    >
      <img src={after} alt={`${alt}, en personnages 3D`} className="absolute inset-0 h-full w-full object-cover" />
      <img
        src={before}
        alt={`${alt}, photo d'origine`}
        className="absolute inset-0 h-full w-full object-cover"
        style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}
      />
      <span className="absolute left-4 top-4 rounded-full bg-black/70 px-3 py-1 text-sm font-semibold text-white">
        Avant
      </span>
      <span className="absolute right-4 top-4 rounded-full bg-black/70 px-3 py-1 text-sm font-semibold text-white">
        Après
      </span>
      <div className="pointer-events-none absolute inset-y-0 w-0.5 bg-white" style={{ left: `${pos}%` }}>
        <span
          aria-hidden
          className="absolute left-1/2 top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-sm font-bold text-foreground shadow-md"
        >
          ‹ ›
        </span>
      </div>
      <input
        type="range"
        min={0}
        max={100}
        value={pos}
        onChange={(e) => setPos(Number(e.target.value))}
        aria-label="Glisser pour comparer la photo et les personnages"
        className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
        data-testid="before-after-range"
      />
    </div>
  );
}
