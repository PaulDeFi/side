"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BRAND, ORDER_DEADLINE } from "@/lib/brand";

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
      className="min-h-[44px] min-w-0 shrink text-[0.8rem] font-extrabold leading-none tracking-tight text-foreground whitespace-nowrap min-[380px]:text-lg"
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

function Footer({ nested = false }: { nested?: boolean }) {
  return (
    <footer
      className={
        nested
          ? "border-t border-border px-5 py-10 text-sm text-muted-foreground sm:px-10"
          : "sheet mt-4 px-5 py-10 text-sm text-muted-foreground sm:px-10"
      }
    >
      <div className="grid gap-6 sm:grid-cols-3">
        <div>
          <p className="text-lg font-extrabold text-foreground">{BRAND.name}</p>
          <p className="mt-2">
            {BRAND.tagline} {BRAND.promise}
          </p>
          <p className="mt-2">
            Contact :{" "}
            <a className="inline-flex min-h-[44px] items-center underline" href={`mailto:${BRAND.email}`}>
              {BRAND.email}
            </a>
          </p>
        </div>
        <div>
          <p className="font-medium text-foreground">Offrir à</p>
          <ul className="mt-2 space-y-1">
            <li>
              <Link className="flex min-h-12 items-center" href="/offrir-a-couple">
                un couple
              </Link>
            </li>
            <li>
              <Link className="flex min-h-12 items-center" href="/offrir-a-enfants">
                un enfant
              </Link>
            </li>
            <li>
              <Link className="inline-flex min-h-[44px] items-center" href="/offrir-a-maman">
                maman
              </Link>
            </li>
            <li>
              <Link className="inline-flex min-h-[44px] items-center" href="/offrir-a-grands-parents">
                les grands-parents
              </Link>
            </li>
            <li>
              <Link className="inline-flex min-h-[44px] items-center" href="/offrir">
                offrir sans spoiler
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="font-medium text-foreground">À lire</p>
          <ul className="mt-2 space-y-1">
            <li>
              <Link className="inline-flex min-h-[44px] items-center" href="/aide">
                Questions
              </Link>
            </li>
            <li>
              <Link className="inline-flex min-h-[44px] items-center" href="/mentions-legales">
                Mentions légales
              </Link>
            </li>
            <li>
              <Link className="flex min-h-12 items-center" href="/cgv">
                CGV
              </Link>
            </li>
            <li>
              <Link className="inline-flex min-h-[44px] items-center" href="/confidentialite">
                Confidentialité
              </Link>
            </li>
            <li>
              <Link className="flex min-h-12 items-center" href="/cookies">
                Cookies
              </Link>
            </li>
            <li>
              <Link className="inline-flex min-h-[44px] items-center" href="/retractation">
                Rétractation / réclamation
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <p className="mt-8 text-xs">
        Les films sont générés avec l'aide d'intelligences artificielles, puis relus par un humain avant envoi. Usage
        privé. Avis : uniquement des testeurs consentants, jamais un compteur inventé.
      </p>
    </footer>
  );
}

export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const hideCta = HIDE_CTA.some((p) => pathname === p || pathname.startsWith(`${p}/`));
  const funnel = pathname === "/creer" || pathname.startsWith("/questions/");
  if (funnel) {
    return <div className="min-h-dvh bg-background">{children}</div>;
  }

  return (
    <div className="page-frame min-h-screen px-3 py-3 sm:px-5 sm:py-5">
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
            <Footer />
          </div>
        </>
      ) : (
        <div className="sheet mx-auto max-w-5xl overflow-x-hidden">
          {pathname === "/offre" ? null : (
            <p
              className="bg-primary px-4 py-2 text-center text-sm leading-snug text-pretty text-primary-foreground"
              data-testid="site-deadline-banner"
            >
              {ORDER_DEADLINE.banner}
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
