export function PosterFrame({
  src,
  alt,
  watermark = true,
}: {
  src: string;
  alt: string;
  watermark?: boolean;
}) {
  return (
    <figure className="relative mt-6 overflow-hidden rounded-[28px] border border-border" data-testid="poster-frame">
      <img src={src} alt={alt} className="w-full" data-testid="poster-image" />
      {watermark ? (
        <span
          className="pointer-events-none absolute right-3 top-3 rounded-full bg-night/55 px-3 py-1 text-xs text-primary-foreground"
          data-testid="poster-watermark"
        >
          Aperçu
        </span>
      ) : null}
    </figure>
  );
}
