"use client";

import { useEffect, useRef, useState } from "react";
import { CLIENT_ERROR, readResponseJson } from "@/lib/api-client";
import { BRAND } from "@/lib/brand";

export function RetractForm() {
  const [sent, setSent] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");
  const turnstileBox = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sitekey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
    if (!sitekey) return;
    type TurnstileApi = { render: (el: HTMLElement, opts: { sitekey: string; callback: (t: string) => void }) => void };
    const win = window as Window & { turnstile?: TurnstileApi };
    const render = () => {
      if (!turnstileBox.current || !win.turnstile) return;
      win.turnstile.render(turnstileBox.current, {
        sitekey,
        callback: (token) => setTurnstileToken(token),
      });
    };
    if (win.turnstile) {
      render();
      return;
    }
    const script = document.createElement("script");
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    script.async = true;
    script.onload = render;
    document.head.appendChild(script);
  }, []);

  if (sent) {
    return (
      <p className="mt-6 rounded-2xl border border-border bg-card p-4" data-testid="contact-sent">
        Demande reçue le {sent}. Un accusé part à votre adresse. Nous répondons depuis {BRAND.email}.
      </p>
    );
  }

  return (
    <form
      className="mt-6 space-y-3"
      onSubmit={async (e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const data = new FormData(form);
        setBusy(true);
        setError(null);
        try {
          const res = await fetch("/api/contact", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              email: String(data.get("email") || ""),
              orderId: String(data.get("orderId") || ""),
              message: String(data.get("message") || ""),
              turnstileToken,
            }),
          });
          const json = await readResponseJson<{ receivedAt?: string; error?: string }>(res);
          if (!res.ok || !json.receivedAt) throw new Error(json.error || CLIENT_ERROR);
          setSent(json.receivedAt);
        } catch (err) {
          setError(err instanceof Error ? err.message : "Envoi impossible.");
        } finally {
          setBusy(false);
        }
      }}
    >
      <input
        required
        name="email"
        data-testid="contact-email"
        className="min-h-12 w-full rounded-2xl border border-border px-4"
        placeholder="E-mail de la commande"
        type="email"
      />
      <input
        name="orderId"
        data-testid="contact-order"
        className="min-h-12 w-full rounded-2xl border border-border px-4"
        placeholder="N° de commande"
      />
      <textarea
        required
        name="message"
        data-testid="contact-message"
        className="min-h-28 w-full rounded-2xl border border-border px-4 py-3"
        placeholder="Votre demande"
      />
      {process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ? (
        <div ref={turnstileBox} className="mt-2" data-testid="contact-turnstile" />
      ) : null}
      {error ? <p className="text-sm text-primary">{error}</p> : null}
      <button
        className="min-h-12 w-full rounded-full bg-primary font-semibold text-primary-foreground disabled:opacity-60"
        type="submit"
        data-testid="contact-submit"
        disabled={busy}
      >
        {busy ? "Envoi…" : "Envoyer"}
      </button>
    </form>
  );
}
