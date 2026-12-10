import { HomeMark } from "@/components/home-mark";

type AuditLink = {
  readonly slug: string;
  readonly name: string;
  readonly city: string;
};

type SiteHeaderProps = {
  readonly audits: readonly AuditLink[];
};

export function SiteHeader({ audits }: SiteHeaderProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-border bg-background">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-6 py-3">
        <HomeMark />
        <details className="relative">
          <summary className="cursor-pointer list-none rounded-full border border-border px-4 py-2 text-sm [&::-webkit-details-marker]:hidden">
            Audits
          </summary>
          <ul className="absolute right-0 mt-2 w-64 rounded-2xl border border-border bg-card p-2">
            {audits.map((audit) => (
              <li key={audit.slug}>
                <a
                  className="block rounded-xl px-3 py-2 hover:bg-muted"
                  href={`/audits/${audit.slug}`}
                >
                  <span className="block text-sm">{audit.name}</span>
                  <span className="block text-xs text-muted-foreground">{audit.city}</span>
                </a>
              </li>
            ))}
          </ul>
        </details>
      </div>
    </header>
  );
}
