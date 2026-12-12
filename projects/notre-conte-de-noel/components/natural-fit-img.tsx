"use client";

/** Affiche une image au plus à sa taille naturelle, bornée en CSS. Un seul fichier dans srcSet. */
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
  const w = width ?? maxCssPx;
  const h = height ?? maxCssPx;
  const fitW = Math.min(maxCssPx, w);
  const fitH = round ? Math.min(maxCssPx, w, h) : Math.max(1, Math.round(h * (fitW / w)));
  const srcSet = `${src} ${w}w`;

  return (
    <img
      src={src}
      alt={alt}
      width={w}
      height={h}
      sizes={sizes ?? `${Math.round(round ? fitH : fitW)}px`}
      srcSet={srcSet}
      className={className}
      data-testid={testId}
      style={
        round
          ? { width: fitH, height: fitH, maxWidth: "100%" }
          : { width: fitW, maxWidth: "100%", height: "auto" }
      }
      onError={onError}
    />
  );
}
