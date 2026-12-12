"use client";

import { useState } from "react";

/** Affiche une image au plus à sa taille naturelle, bornée en CSS. srcSet = 1 fichier (pas de 2×). */
export function NaturalFitImg({
  src,
  alt,
  maxCssPx,
  width,
  height,
  sizes,
  className,
  testId,
  round,
  onError,
}: {
  src: string;
  alt: string;
  maxCssPx: number;
  width?: number;
  height?: number;
  sizes?: string;
  className?: string;
  testId?: string;
  round?: boolean;
  onError?: () => void;
}) {
  const [nat, setNat] = useState<{ w: number; h: number } | null>(
    width && height ? { w: width, h: height } : null,
  );
  const w = nat?.w ?? width ?? maxCssPx;
  const h = nat?.h ?? height ?? maxCssPx;
  const edge = round ? Math.min(maxCssPx, w, h) : Math.min(maxCssPx, w);
  const fitW = round ? edge : edge;
  const fitH = round ? edge : Math.max(1, Math.round(h * (fitW / w)));
  const srcSet = `${src} ${w}w`;

  return (
    <img
      src={src}
      alt={alt}
      width={w}
      height={h}
      sizes={sizes ?? `${Math.round(fitW)}px`}
      srcSet={srcSet}
      className={className}
      data-testid={testId}
      style={
        round
          ? { width: fitW, height: fitH, maxWidth: "100%" }
          : { width: fitW, height: "auto", maxWidth: "100%" }
      }
      onError={onError}
      onLoad={(e) => {
        const img = e.currentTarget;
        if (img.naturalWidth && img.naturalHeight) {
          setNat({ w: img.naturalWidth, h: img.naturalHeight });
        }
      }}
    />
  );
}
