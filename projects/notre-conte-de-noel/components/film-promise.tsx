import { FILM_PROMISE } from "@/lib/brand";

export function FilmPromiseBanner({ testId = "film-promise" }: { testId?: string }) {
  return (
    <p
      className="rounded-[24px] border border-primary/35 bg-muted px-4 py-3 text-sm font-medium leading-snug text-foreground"
      data-testid={testId}
    >
      {FILM_PROMISE.banner}
    </p>
  );
}
