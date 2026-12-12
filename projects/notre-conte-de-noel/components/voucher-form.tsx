"use client";

import { useState } from "react";
import { CLIENT_ERROR, readResponseJson } from "@/lib/api-client";
import { CLOSED_BANNER, isFunnelClosed } from "@/lib/calendar";
import { VOUCHER, euros } from "@/lib/pricing";

export function VoucherForm() {
  const [email, setEmail] = useState("");
  const [emailConfirm, setEmailConfirm] = useState("");
  const [immediate, setImmediate] = useState(false);
  const [waive, setWaive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const closed = isFunnelClosed();

  async function pay() {
    if (email.trim().toLowerCase() !== emailConfirm.trim().toLowerCase()) {
      setError("Confirmez le même e-mail.");
      return;
    }
    if (!immediate || !waive) {
      setError("Les deux cases d'information sur la rétractation sont obligatoires.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productKind: "voucher",
          email,
          immediate,
          waive,
        }),
      });
      const json = await readResponseJson<{ url?: string; error?: string }>(res);
      if (!res.ok || !json.url) throw new Error(json.error || CLIENT_ERROR);
      window.location.assign(json.url);
    } catch (e) {
      setError(e instanceof Error ? e.message : CLIENT_ERROR);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <p className="font-serif text-3xl">{euros(VOUCHER.priceCents)} TTC</p>
      <input
        data-testid="voucher-email"
        type="email"
        className="min-h-12 w-full rounded-2xl border border-border bg-card px-4"
        placeholder="E-mail de l'acheteur"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <input
        data-testid="voucher-email-confirm"
        type="email"
        className="min-h-12 w-full rounded-2xl border border-border bg-card px-4"
        placeholder="Confirmez l'e-mail"
        value={emailConfirm}
        onChange={(e) => setEmailConfirm(e.target.value)}
      />
      <label className="flex min-h-12 items-center gap-3 text-sm">
        <input
          data-testid="consent-immediate"
          type="checkbox"
          className="h-11 w-11 shrink-0 accent-primary"
          checked={immediate}
          onChange={(e) => setImmediate(e.target.checked)}
        />
        <span>Je demande l'envoi immédiat du bon cadeau numérique.</span>
      </label>
      <label className="flex min-h-12 items-center gap-3 text-sm">
        <input
          data-testid="consent-waive"
          type="checkbox"
          className="h-11 w-11 shrink-0 accent-primary"
          checked={waive}
          onChange={(e) => setWaive(e.target.checked)}
        />
        <span>
          Je reconnais que le bon est un contenu numérique fourni immédiatement, et que le droit de rétractation
          légal ne s'applique plus une fois envoyé.
        </span>
      </label>
      {closed ? <p className="text-sm text-primary">{CLOSED_BANNER}</p> : null}
      {error ? <p className="text-sm text-primary">{error}</p> : null}
      <button
        type="button"
        data-testid="voucher-pay"
        disabled={busy || closed}
        onClick={() => void pay()}
        className="w-full min-h-12 rounded-full bg-primary font-semibold text-primary-foreground disabled:opacity-60"
      >
        {busy ? "Redirection…" : closed ? CLOSED_BANNER : "Offrir le bon, avec obligation de paiement"}
      </button>
    </div>
  );
}
