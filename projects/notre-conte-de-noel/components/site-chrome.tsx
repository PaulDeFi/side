"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BRAND, ORDER_DEADLINE } from "@/lib/brand";

const NAV = [
  { href: "/#exemple", label: "Un exemple de style" },
  { href: "/#etapes", label: "Comment ça se passe" },
  { href: "/#prix", label: "Prix" },
];

const HIDE_CTA = ["/offre", "/apercu", "/merci"];

export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const hideCta = HIDE_CTA.some((p) => pathname === p || pathname.startsWith(`${p}/`));

  return (
    <>
      <p className="bg-pine px-4 py-2 text-center text-sm text-primary-foreground">{ORDER_DEADLINE.banner}</p>
      <header className="sticky top-0 z-30 border-b border-border/70 bg-background/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
          <Link href="/" className="min-h-11 font-serif text-xl font-semibold tracking-tight text-pine">
            {BRAND.name}
          </Link>
          <nav className="hidden items-center gap-5 text-sm text-muted-foreground sm:flex">
            {NAV.map((item) => (
              <Link key={item.href} href={item.href} className="inline-flex min-h-11 items-center hover:text-foreground">
                {item.label}
              </Link>
            ))}
          </nav>
          {hideCta ? (
            <span className="min-h-11" />
          ) : (
            <Link
              href="/creer"
              className="inline-flex min-h-11 items-center rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
            >
              Créer mon conte
            </Link>
          )}
        </div>
      </header>
      {children}
      <footer className="border-t border-border bg-card px-4 py-10 text-sm text-muted-foreground">
        <div className="mx-auto grid max-w-5xl gap-6 sm:grid-cols-3">
          <div>
            <p className="font-serif text-lg text-foreground">{BRAND.name}</p>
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
                <Link className="inline-flex min-h-[44px] items-center" href="/offrir-a-couple">
                  un couple
                </Link>
              </li>
              <li>
                <Link className="inline-flex min-h-[44px] items-center" href="/offrir-a-enfants">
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
                <Link className="inline-flex min-h-[44px] items-center" href="/cgv">
                  CGV
                </Link>
              </li>
              <li>
                <Link className="inline-flex min-h-[44px] items-center" href="/confidentialite">
                  Confidentialité
                </Link>
              </li>
              <li>
                <Link className="inline-flex min-h-[44px] items-center" href="/cookies">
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
        <p className="mx-auto mt-8 max-w-5xl text-xs">
          Les films sont générés avec l'aide d'intelligences artificielles, puis relus par un humain avant envoi. Usage
          privé. Pas d'avis affichés tant qu'aucun client n'a reçu le sien.
        </p>
      </footer>
    </>
  );
}
