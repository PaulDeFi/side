import { PHOTO_TO_PIXAR_PAIRS } from "@/lib/photo-to-pixar";

function Slot({
  src,
  alt,
  caption,
}: {
  src?: string;
  alt: string;
  caption: string;
}) {
  if (!src) {
    return (
      <figure>
        <div
          className="flex h-44 w-full items-center justify-center rounded-2xl border border-dashed border-border bg-card text-center text-xs text-muted-foreground sm:h-56"
          data-testid="photo-to-3d-empty"
        >
          Photo à venir
        </div>
        <figcaption className="mt-2 text-center text-xs text-muted-foreground">{caption}</figcaption>
      </figure>
    );
  }
  return (
    <figure>
      <img src={src} alt={alt} className="h-44 w-full rounded-2xl object-cover sm:h-56" />
      <figcaption className="mt-2 text-center text-xs text-muted-foreground">{caption}</figcaption>
    </figure>
  );
}

export function PhotoTo3d() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" data-testid="photo-to-3d">
      {PHOTO_TO_PIXAR_PAIRS.map((pair) => (
        <article
          key={pair.id}
          className="rounded-[32px] border border-border bg-muted p-3"
          data-testid={`photo-to-3d-pair-${pair.id}`}
        >
          {pair.name ? <p className="px-1 text-sm font-semibold">{pair.name}</p> : null}
          <div className="mt-2 grid grid-cols-2 gap-2">
            <Slot
              src={pair.photo}
              alt={pair.name ? `Photo de référence, ${pair.name}` : "Photo de référence d'un couple"}
              caption="Votre photo"
            />
            <Slot
              src={pair.film}
              alt={pair.name ? `Personnage 3D de ${pair.name}` : "Personnages 3D du couple"}
              caption="Dans le film"
            />
          </div>
        </article>
      ))}
    </div>
  );
}
