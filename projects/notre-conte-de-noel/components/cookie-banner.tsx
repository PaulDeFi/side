"use client";

import { useEffect, useState } from "react";
import { CONSENT_STORAGE_KEY } from "@/lib/funnel";
import { parseCookieChoice, type CookieChoice } from "@/lib/consent";

export function CookieBanner() {
  const [choice, setChoice] = useState<CookieChoice | "unknown">("unknown");

  useEffect(() => {
    const stored = parseCookieChoice(window.localStorage.getItem(CONSENT_STORAGE_KEY));
    setChoice(stored);
  }, []);

  if (choice === "unknown" || choice === "essential" || choice === "all") {
    if (choice === "unknown") return null;
    if (choice !== null) return null;
  }

  if (choice !== null) return null;

  function save(next: Exclude<CookieChoice, null>) {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, next);
    document.cookie = `ncdn-consent=${next}; path=/; max-age=15552000; SameSite=Lax`;
    setChoice(next);
    window.dispatchEvent(new Event("ncdn-consent"));
  }

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card p-4 shadow-lg">
      <div className="mx-auto flex max-w-5xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-foreground">
          Des cookies de mesure et le pixel Meta ne partent que si vous acceptez.
          Le site fonctionne sans eux. Détails dans{" "}
          <a className="underline" href="/cookies">
            Cookies
          </a>
          .
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            className="flex-1 rounded-full border border-border px-4 py-2 text-sm sm:flex-none"
            data-testid="cookies-reject"
            onClick={() => save("essential")}
          >
            Tout refuser
          </button>
          <button
            type="button"
            className="flex-1 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground sm:flex-none"
            data-testid="cookies-accept"
            onClick={() => save("all")}
          >
            Tout accepter
          </button>
        </div>
      </div>
    </div>
  );
}
