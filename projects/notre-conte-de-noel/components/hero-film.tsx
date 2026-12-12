"use client";

import { useEffect, useRef, useState } from "react";

const POSTER = "/films/hero-poster.webp";
const STILL = "/funnel/home/hero.webp";

export function HeroFilm({
  wideSrc,
  tallSrc,
}: {
  wideSrc?: string | null;
  tallSrc?: string | null;
}) {
  const video = useRef<HTMLVideoElement | null>(null);
  const [active, setActive] = useState(false);
  const [muted, setMuted] = useState(true);
  const [failed, setFailed] = useState(false);
  const hasVideo = Boolean(wideSrc || tallSrc);

  useEffect(() => {
    const el = video.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        setActive(true);
        void el.play().catch(() => undefined);
      },
      { rootMargin: "200px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const el = video.current;
    if (!el || !active) return;
    void el.play().catch(() => undefined);
  }, [active]);

  if (!hasVideo || failed) {
    return (
      <figure>
        <img
          src={STILL}
          alt="Un couple sur son canapé regarde son propre film de Noël animé à la télévision"
          className="aspect-video w-full rounded-[32px] object-cover"
          data-testid="hero-still"
        />
      </figure>
    );
  }

  return (
    <figure className="relative" data-testid="hero-video">
      <video
        ref={video}
        className="aspect-video w-full rounded-[32px] object-cover"
        poster={POSTER}
        muted={muted}
        playsInline
        loop
        autoPlay
        preload="none"
        data-testid="hero-video-el"
        onError={() => setFailed(true)}
      >
        {active ? (
          <>
            {wideSrc ? <source src={wideSrc} type="video/mp4" media="(min-width: 640px)" /> : null}
            {tallSrc ? <source src={tallSrc} type="video/mp4" /> : wideSrc ? <source src={wideSrc} type="video/mp4" /> : null}
          </>
        ) : null}
      </video>
      <button
        type="button"
        data-testid="hero-sound"
        className="absolute bottom-3 right-3 min-h-11 min-w-11 rounded-full bg-black/55 px-3 text-sm font-semibold text-white"
        onClick={() => {
          const next = !muted;
          setMuted(next);
          if (video.current) video.current.muted = next;
        }}
      >
        {muted ? "Son" : "Muet"}
      </button>
    </figure>
  );
}
