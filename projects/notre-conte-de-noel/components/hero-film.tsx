"use client";

import { useEffect, useRef, useState } from "react";

const POSTER = "/films/hero-poster.webp";
const SRC_WIDE = "/films/hero-16x9.mp4";
const SRC_TALL = "/films/hero-9x16.mp4";

export function HeroFilm() {
  const video = useRef<HTMLVideoElement | null>(null);
  const [active, setActive] = useState(false);
  const [muted, setMuted] = useState(true);
  const [failed, setFailed] = useState(false);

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

  if (failed) {
    return (
      <figure>
        <img
          src="/funnel/home/hero.webp"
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
            <source src={SRC_WIDE} type="video/mp4" media="(min-width: 640px)" />
            <source src={SRC_TALL} type="video/mp4" />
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
