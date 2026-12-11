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
import { DELIVERY, EXPRESS_WINDOW, GUARANTEE, ORDER_DEADLINE } from "@/lib/brand";
import { isExpressOpen, isStandardOpen } from "@/lib/calendar";
import { CONSENT_STORAGE_KEY, UTM_STORAGE_KEY } from "@/lib/funnel";
import { marketingAllowed, parseCookieChoice } from "@/lib/consent";
import { pixelInitiateCheckout } from "@/lib/meta-events";
import { CLIENT_ERROR, readResponseJson } from "@/lib/api-client";
import { readStoredAttribution } from "@/lib/utm";
import type { Order } from "@/lib/orders";

export function OfferForm({
  order,
}: {
  order: Pick<Order, "id" | "extras" | "previewSvg" | "photoPath" | "email">;
}) {
  const [duration, setDuration] = useState<DurationId>(DEFAULT_DURATION);
  const [extras, setExtras] = useState(order.extras);
  const [immediate, setImmediate] = useState(false);
  const [waive, setWaive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const expressOk = isExpressOpen();
  const standardOk = isStandardOpen();
  const closed = !standardOk && !expressOk;
  const effectiveExtras = {
    ...extras,
    express: expressOk ? (!standardOk ? true : Boolean(extras.express)) : false,
  };
  const total = computeTotalCents(duration, effectiveExtras);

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
      const utm = readStoredAttribution(
        window.localStorage.getItem(UTM_STORAGE_KEY),
        document.cookie,
      );
      const pixelId = process.env.NEXT_PUBLIC_META_PIXEL_ID;
      if (pixelId && marketingAllowed(parseCookieChoice(window.localStorage.getItem(CONSENT_STORAGE_KEY)))) {
        const w = window as Window & { fbq?: (...args: unknown[]) => void };
        if (w.fbq) {
          const ev = pixelInitiateCheckout({ id: order.id, amountCents: total });
          w.fbq(
            "track",
            "InitiateCheckout",
            { value: ev.value, currency: ev.currency, order_id: ev.order_id },
            { eventID: ev.eventID },
          );
        }
      }
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: order.id,
          duration,
          extras: effectiveExtras,
          immediate,
          waive,
          utm,
        }),
      });
      const json = await readResponseJson<{ url?: string; error?: string }>(res);
      if (!res.ok || !json.url) throw new Error(json.error || CLIENT_ERROR);
      window.location.assign(json.url);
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
        {(Object.keys(EXTRAS) as ExtraId[]).map((id) => {
          const locked = id === "express" && !expressOk;
          return (
            <label key={id} className="flex cursor-pointer items-start gap-3 rounded-3xl border border-border p-4">
              <input
                type="checkbox"
                data-testid={`extra-${id}`}
                checked={id === "express" ? Boolean(effectiveExtras.express) : Boolean(extras[id])}
                disabled={locked}
                onChange={() => {
                  if (!locked) toggle(id);
                }}
              />
              <span>
                <span className="font-medium">
                  {EXTRAS[id].label} — {euros(EXTRAS[id].priceCents)}
                </span>
                <span className="mt-1 block text-sm text-muted-foreground">
                  {locked
                    ? `Express uniquement les ${EXPRESS_WINDOW.fromLabel} et ${EXPRESS_WINDOW.toLabel}, selon la capacité.`
                    : EXTRAS[id].pitch}
                </span>
              </span>
            </label>
          );
        })}
      </fieldset>

      <p className="font-serif text-3xl">Total {euros(total)} TTC</p>
      <p className="text-sm text-muted-foreground">
        Paiement unique. En cliquant, vous commandez avec obligation de payer.
      </p>
      {!standardOk && !expressOk ? (
        <p className="text-sm text-primary">Les commandes sont closes depuis le {ORDER_DEADLINE.label}.</p>
      ) : null}
      <p className="text-sm text-muted-foreground" data-testid="offer-calendar">
        {ORDER_DEADLINE.longLabel}. {GUARANTEE.label}. Livraison {DELIVERY.noonLabel} pour une commande standard.
      </p>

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
        disabled={busy || closed}
        className="w-full min-h-12 rounded-full bg-primary px-5 py-3 font-semibold text-primary-foreground disabled:opacity-60"
      >
        {busy ? "Redirection…" : "Commander avec obligation de paiement"}
      </button>
    </div>
  );
}
