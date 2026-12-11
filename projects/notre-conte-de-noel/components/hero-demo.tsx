"use client";

import { useEffect, useRef, useState } from "react";

export function HeroDemo({
  large = false,
  onDark = false,
  autoPlay = true,
  testId = "hero-video",
  soundTestId = "hero-sound",
}: {
  large?: boolean;
  onDark?: boolean;
  autoPlay?: boolean;
  testId?: string;
  soundTestId?: string;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    el.muted = true;
    if (autoPlay) void el.play().catch(() => undefined);
  }, [autoPlay]);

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
      <div className="relative overflow-hidden rounded-[28px] bg-night">
        <video
          ref={videoRef}
          data-testid={testId}
          className={
            large
              ? "h-[min(38vh,220px)] w-full object-cover sm:h-[min(56vh,520px)]"
              : "max-h-56 w-full object-cover sm:max-h-80"
          }
          poster="/hero-poster.jpg"
          muted={muted}
          autoPlay={autoPlay}
          playsInline
          loop
          preload="metadata"
        >
          <source src="/demo-master.mp4" type="video/mp4" />
          <source src="/demo.mp4" type="video/mp4" />
        </video>
        <button
          type="button"
          data-testid={soundTestId}
          className="absolute bottom-3 right-3 inline-flex min-h-[44px] items-center rounded-full bg-card px-4 text-sm font-semibold text-primary"
          onClick={toggleSound}
        >
          {muted ? "Activer le son" : "Couper le son"}
        </button>
      </div>
      <p className={`mt-2 text-xs ${onDark ? "text-primary-foreground/75" : "text-muted-foreground"}`}>
        Nous avons généré cet extrait de démonstration par IA
      </p>
    </div>
  );
}
