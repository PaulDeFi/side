import { carouselFrames } from "@/lib/illustrations";

export function StillCarousel() {
  const frames = carouselFrames();
  const loop = [...frames, ...frames];
  return (
    <div className="relative overflow-hidden py-5" data-testid="still-carousel">
      <div className="still-track flex w-max gap-4">
        {loop.map((still, i) => (
          <img
            key={`${still.src}-${i}`}
            src={still.src}
            alt={i < frames.length ? still.alt : ""}
            loading={i < 3 ? "eager" : "lazy"}
            className="h-36 w-52 shrink-0 rounded-[32px] object-cover sm:h-44 sm:w-64 sm:rounded-[64px]"
          />
        ))}
      </div>
    </div>
  );
}
