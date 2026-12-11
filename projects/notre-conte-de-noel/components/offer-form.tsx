"use client";

import { useState } from "react";
import {
  DEFAULT_DURATION,
  DURATIONS,
  EXTRAS,
  computeTotalCents,
  euros,
  type DurationId,
  type ExtraId,
} from "@/lib/pricing";
import type { Order } from "@/lib/orders";

export function OfferForm({ order }: { order: Pick<Order, "id" | "extras"> }) {
  const [duration, setDuration] = useState<DurationId>(DEFAULT_DURATION);
  const [extras, setExtras] = useState(order.extras);
  const [immediate, setImmediate] = useState(false);
  const [waive, setWaive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const total = computeTotalCents(duration, extras);

  function toggle(id: ExtraId) {
    setExtras((e) => ({ ...e, [id]: !e[id] }));
  }

  async function pay() {
    if (!immediate || !waive) {
      setError("Les deux cases d'information sur la rétractation sont obligatoires pour lancer la production.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: order.id, duration, extras, immediate, waive }),
      });
      const json = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !json.url) throw new Error(json.error || "Paiement indisponible.");
      window.location.href = json.url;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <fieldset className="space-y-3">
        <legend className="font-serif text-2xl">Durée</legend>
        {Object.values(DURATIONS).map((offer) => (
          <label
            key={offer.id}
            className={`flex cursor-pointer items-start gap-3 rounded-3xl border p-4 ${duration === offer.id ? "border-primary" : "border-border"}`}
          >
            <input
              type="radio"
              name="duration"
              data-testid={`duration-${offer.id}`}
              checked={duration === offer.id}
              onChange={() => setDuration(offer.id)}
            />
            <span>
              <span className="font-medium">
                {offer.minutesLabel} — {euros(offer.priceCents)}
              </span>
              <span className="mt-1 block text-sm text-muted-foreground">{offer.pitch}</span>
            </span>
          </label>
        ))}
      </fieldset>

      <fieldset className="space-y-3">
        <legend className="font-serif text-2xl">Options</legend>
        {(Object.keys(EXTRAS) as ExtraId[]).map((id) => (
          <label key={id} className="flex cursor-pointer items-start gap-3 rounded-3xl border border-border p-4">
            <input
              type="checkbox"
              data-testid={`extra-${id}`}
              checked={Boolean(extras[id])}
              onChange={() => toggle(id)}
            />
            <span>
              <span className="font-medium">
                {EXTRAS[id].label} — {euros(EXTRAS[id].priceCents)}
              </span>
              <span className="mt-1 block text-sm text-muted-foreground">{EXTRAS[id].pitch}</span>
            </span>
          </label>
        ))}
      </fieldset>

      <p className="font-serif text-3xl">Total {euros(total)} TTC</p>
      <p className="text-sm text-muted-foreground">Un paiement. Pas d'abonnement. Bouton : commander avec obligation de paiement.</p>

      <label className="flex items-start gap-2 text-sm">
        <input
          type="checkbox"
          data-testid="consent-immediate"
          checked={immediate}
          onChange={(e) => setImmediate(e.target.checked)}
        />
        <span>
          Je demande l'exécution immédiate de la production de mon conte personnalisé (scénario, images, film).
        </span>
      </label>
      <label className="flex items-start gap-2 text-sm">
        <input
          type="checkbox"
          data-testid="consent-waive"
          checked={waive}
          onChange={(e) => setWaive(e.target.checked)}
        />
        <span>
          Je reconnais perdre mon droit de rétractation légal une fois le contenu numérique entièrement fourni, parce
          que le film est confectionné selon mes spécifications. La garantie « satisfait ou refait, sinon remboursé »
          sous 14 jours après livraison, avec 1 retouche gratuite du scénario, reste.
        </span>
      </label>

      {error ? <p className="text-sm text-primary">{error}</p> : null}

      <button
        type="button"
        onClick={pay}
        data-testid="pay-button"
        disabled={busy}
        className="w-full min-h-12 rounded-full bg-primary px-5 py-3 font-semibold text-primary-foreground disabled:opacity-60"
      >
        {busy ? "Redirection…" : "Commander avec obligation de paiement"}
      </button>
    </div>
  );
}
