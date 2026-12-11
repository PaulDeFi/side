const PAIRS = [
  {
    photo: "/examples/example-lea-photo.jpg",
    film: "/examples/example-lea-3d.jpg",
    name: "Léa",
  },
  {
    photo: "/examples/example-paul-photo.jpg",
    film: "/examples/example-paul-3d.jpg",
    name: "Paul",
  },
];

export function PhotoTo3d() {
  return (
    <div className="grid gap-6 sm:grid-cols-2" data-testid="photo-to-3d">
      {PAIRS.map((pair) => (
        <article key={pair.name} className="rounded-[32px] border border-border bg-muted p-3">
          <p className="px-1 text-sm font-semibold">{pair.name}</p>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <figure>
              <img
                src={pair.photo}
                alt={`Photo de référence, ${pair.name}`}
                className="h-44 w-full rounded-2xl object-cover sm:h-56"
              />
              <figcaption className="mt-2 text-center text-xs text-muted-foreground">Votre photo</figcaption>
            </figure>
            <figure>
              <img
                src={pair.film}
                alt={`Personnage 3D de ${pair.name}`}
                className="h-44 w-full rounded-2xl object-cover sm:h-56"
              />
              <figcaption className="mt-2 text-center text-xs text-muted-foreground">Dans le film</figcaption>
            </figure>
          </div>
        </article>
      ))}
    </div>
  );
}
