"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BRAND, ORDER_DEADLINE } from "@/lib/brand";
import { CLOSED_BANNER, isFunnelClosed } from "@/lib/calendar";
import { showAllRecipients } from "@/lib/flags";

const NAV = [
  { href: "/#personnages", label: "Personnages" },
  { href: "/#etapes", label: "Comment ça marche" },
  { href: "/#prix", label: "Tarifs" },
];

const HIDE_CTA = ["/offre", "/apercu", "/merci"];

function Logo() {
  return (
    <Link
      href="/"
      className="inline-flex min-h-[44px] min-w-0 shrink items-center text-[0.8rem] font-extrabold leading-none tracking-tight text-foreground whitespace-nowrap min-[380px]:text-lg"
    >
      {BRAND.name}
    </Link>
  );
}

function NavLinks() {
  return (
    <nav className="hidden items-center gap-6 text-sm text-muted-foreground md:flex">
      {NAV.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          data-testid={item.label === "Tarifs" ? "nav-tarifs" : undefined}
          className="inline-flex min-h-11 min-w-11 items-center justify-center hover:text-foreground"
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}

function HeaderCta({ hide }: { hide: boolean }) {
  if (hide) return <span className="min-h-11" />;
  if (isFunnelClosed()) {
    return (
      <span
        data-testid="header-cta"
        className="inline-flex min-h-[44px] shrink-0 items-center rounded-full bg-muted px-3 py-2 text-xs font-extrabold text-muted-foreground whitespace-nowrap min-[380px]:px-4 min-[380px]:text-sm"
      >
        {CLOSED_BANNER}
      </span>
    );
  }
  return (
    <Link
      href="/creer"
      data-testid="header-cta"
      className="inline-flex min-h-[44px] shrink-0 items-center rounded-full bg-primary px-3 py-2 text-xs font-extrabold text-primary-foreground whitespace-nowrap min-[380px]:px-4 min-[380px]:text-sm"
    >
      <span className="min-[380px]:hidden">Créer</span>
      <span className="hidden min-[380px]:inline">Créer mon film</span>
    </Link>
  );
}

const LEGAL_LINKS = [
  { href: "/aide", label: "Questions" },
  { href: "/mentions-legales", label: "Mentions" },
  { href: "/cgv", label: "CGV" },
  { href: "/confidentialite", label: "Confidentialité" },
  { href: "/cookies", label: "Cookies" },
  { href: "/retractation", label: "Rétractation" },
] as const;

const OFFER_LINKS = [
  { href: "/offrir-a-couple", label: "un couple" },
  { href: "/offrir-a-enfants", label: "un enfant" },
  { href: "/offrir-a-maman", label: "maman" },
  { href: "/offrir-a-grands-parents", label: "les grands-parents" },
  { href: "/offrir", label: "offrir sans spoiler" },
] as const;

function Footer({ nested = false, homePad = false }: { nested?: boolean; homePad?: boolean }) {
  const pad = homePad ? "pb-20 sm:pb-6" : "";
  return (
    <footer
      data-testid="site-footer"
      className={
        nested
          ? `border-t border-border px-5 pt-3 text-[11px] leading-tight text-muted-foreground sm:px-10 sm:pt-5 ${pad || "pb-4"}`
          : `sheet mt-4 px-5 pt-3 text-[11px] leading-tight text-muted-foreground sm:px-10 sm:pt-5 ${pad || "pb-4"}`
      }
    >
      <p className="text-sm font-extrabold text-foreground">{BRAND.name}</p>
      {showAllRecipients() ? (
        <nav className="mt-3 flex flex-wrap items-center gap-x-1" data-testid="footer-offer">
          <span className="mr-1 font-medium text-foreground">Offrir à</span>
          {OFFER_LINKS.map((item, i) => (
            <span key={item.href} className="inline-flex items-center whitespace-nowrap">
              <Link className="inline-flex min-h-11 min-w-11 items-center justify-center px-1.5 hover:underline" href={item.href}>
                {item.label}
              </Link>
              {i < OFFER_LINKS.length - 1 ? (
                <span aria-hidden className="select-none px-0.5">
                  ·
                </span>
              ) : null}
            </span>
          ))}
        </nav>
      ) : null}
      <nav className="mt-2 flex flex-wrap items-center gap-x-0 gap-y-0" data-testid="footer-legal">
        {LEGAL_LINKS.map((item, i) => (
          <span key={item.href} className="inline-flex items-center whitespace-nowrap">
            <Link
              className="inline-flex min-h-11 min-w-11 items-center justify-center px-1.5 hover:underline"
              href={item.href}
            >
              {item.label}
            </Link>
            {i < LEGAL_LINKS.length - 1 ? (
              <span aria-hidden className="select-none px-0.5">
                ·
              </span>
            ) : null}
          </span>
        ))}
      </nav>
      <p className="mt-1">
        Contact :{" "}
        <a className="inline-flex min-h-11 items-center underline" href={`mailto:${BRAND.email}`}>
          {BRAND.email}
        </a>
      </p>
      <p className="mt-1 text-[10px] leading-snug">
        Films générés par IA, relus par un humain. Usage privé.
      </p>
    </footer>
  );
}

export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const hideCta = HIDE_CTA.some((p) => pathname === p || pathname.startsWith(`${p}/`));
  const funnel = pathname === "/creer" || pathname.startsWith("/questions/");
  const closed = isFunnelClosed();
  const deadlineBanner = closed ? CLOSED_BANNER : ORDER_DEADLINE.banner;
  if (funnel) {
    return (
      <div className="min-h-dvh bg-background">
        {closed ? (
          <p className="bg-primary px-4 py-2 text-center text-sm text-primary-foreground" data-testid="closed-banner">
            {CLOSED_BANNER}
          </p>
        ) : null}
        {children}
      </div>
    );
  }

  return (
    <div className="page-frame min-h-screen px-3 py-3 sm:px-5 sm:py-5">
      {closed ? (
        <p className="mb-3 rounded-full bg-primary px-4 py-2 text-center text-sm text-primary-foreground" data-testid="closed-banner">
          {CLOSED_BANNER}
        </p>
      ) : null}
      {isHome ? (
        <>
          <div className="sheet mx-auto max-w-6xl px-5 py-3 sm:px-10">
            <header className="flex flex-nowrap items-center justify-between gap-2">
              <Logo />
              <NavLinks />
              <HeaderCta hide={hideCta} />
            </header>
          </div>
          <div className="mx-auto mt-3 max-w-6xl">{children}</div>
          <div className="mx-auto max-w-6xl">
            <Footer homePad />
          </div>
        </>
      ) : (
        <div className="sheet mx-auto max-w-5xl overflow-x-hidden">
          {pathname === "/offre" ? null : (
            <p
              className="bg-primary px-4 py-2 text-center text-sm leading-snug text-pretty text-primary-foreground"
              data-testid="site-deadline-banner"
            >
              {deadlineBanner}
            </p>
          )}
          <header className="flex flex-nowrap items-center justify-between gap-2 px-4 py-3 sm:px-6">
            <Logo />
            <NavLinks />
            <HeaderCta hide={hideCta} />
          </header>
          {children}
          <Footer nested />
        </div>
      )}
    </div>
  );
}
