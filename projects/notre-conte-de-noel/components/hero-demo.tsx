"use client";

import { useEffect, useRef, useState } from "react";

export function HeroDemo({
  large = false,
  autoPlay = true,
  testId = "hero-video",
  soundTestId = "hero-sound",
}: {
  large?: boolean;
  autoPlay?: boolean;
  testId?: string;
  soundTestId?: string;
}) {
  void large;
  const videoRef = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    el.muted = true;
    if (autoPlay) void el.play().catch(() => undefined);
  }, [autoPlay]);

  function launch() {
    const el = videoRef.current;
    if (!el) return;
    el.muted = false;
    setMuted(false);
    void el.play().catch(() => undefined);
  }

  function toggleSound() {
    const el = videoRef.current;
    if (!el) return;
    const nextMuted = !muted;
    el.muted = nextMuted;
    setMuted(nextMuted);
    if (!nextMuted) void el.play().catch(() => undefined);
  }

  return (
    <div>
      <div className="relative overflow-hidden rounded-[32px] bg-night">
        <video
          ref={videoRef}
          data-testid={testId}
          className="aspect-video w-full cursor-pointer object-cover"
          poster="/stills/hero-living-room.jpg"
          muted={muted}
          autoPlay={autoPlay}
          playsInline
          loop
          preload="metadata"
          onClick={launch}
        >
          <source src="/demo-master.mp4" type="video/mp4" />
          <source src="/demo.mp4" type="video/mp4" />
        </video>
        {muted ? (
          <button
            type="button"
            data-testid="hero-play"
            className="absolute inset-0 grid place-items-center bg-black/20"
            onClick={launch}
            aria-label="Lancer la démonstration"
          >
            <span className="grid h-14 w-14 place-items-center rounded-full bg-primary text-2xl text-primary-foreground">
              ▶
            </span>
          </button>
        ) : null}
        <button
          type="button"
          data-testid={soundTestId}
          className="absolute bottom-3 right-3 z-10 inline-flex min-h-[44px] items-center rounded-full bg-card px-4 text-sm font-semibold text-primary"
          onClick={toggleSound}
        >
          {muted ? "Activer le son" : "Couper le son"}
        </button>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">Nous avons généré cet extrait de démonstration par IA</p>
    </div>
  );
}
