"use client";

import { useEffect, useRef, useState } from "react";

export function HeroDemo() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    el.muted = true;
    void el.play().catch(() => undefined);
  }, []);

  function toggleSound() {
    const el = videoRef.current;
    if (!el) return;
    const nextMuted = !muted;
    el.muted = nextMuted;
    setMuted(nextMuted);
    if (!nextMuted) void el.play().catch(() => undefined);
  }

  return (
    <div className="mb-6">
      <div className="relative overflow-hidden rounded-[28px] bg-night">
        <video
          ref={videoRef}
          data-testid="hero-video"
          className="max-h-56 w-full object-cover sm:max-h-80"
          poster="/hero-poster.jpg"
          muted={muted}
          autoPlay
          playsInline
          loop
          preload="metadata"
        >
          <source src="/demo.mp4" type="video/mp4" />
        </video>
        <button
          type="button"
          data-testid="hero-sound"
          className="absolute bottom-3 right-3 inline-flex min-h-11 items-center rounded-full bg-card px-4 text-sm font-semibold text-primary"
          onClick={toggleSound}
        >
          {muted ? "Activer le son" : "Couper le son"}
        </button>
      </div>
      <p className="mt-2 text-xs text-primary-foreground/70">Extrait de démonstration généré par IA</p>
    </div>
  );
}
