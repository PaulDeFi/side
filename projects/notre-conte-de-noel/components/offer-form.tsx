"use client";

import { useState } from "react";
import {
  DEFAULT_DURATION,
  DURATIONS,
  EXTRAS,
  FILM_DURATIONS,
  computeTotalCents,
  euros,
  extrasFromQuestionnaire,
  type DurationId,
  type ExtraId,
} from "@/lib/pricing";
import { FILM_PROMISE, GUARANTEE, ORDER_DEADLINE } from "@/lib/brand";
import { COMPANY } from "@/lib/legal";
import { FilmPromiseBanner } from "@/components/film-promise";
import {
  CLOSED_ERROR,
  expressOfferCopy,
  expressShouldPreselect,
  isExpressOpen,
  isFunnelClosed,
} from "@/lib/calendar";
import { CONSENT_STORAGE_KEY, UTM_STORAGE_KEY } from "@/lib/funnel";
import { marketingAllowed, parseCookieChoice } from "@/lib/consent";
import { pixelInitiateCheckout } from "@/lib/meta-events";
import { PaymentMarks } from "@/components/payment-marks";
import { CLIENT_ERROR, readResponseJson } from "@/lib/api-client";
import { readStoredAttribution } from "@/lib/utm";
import { showUpsells } from "@/lib/flags";
import type { Order } from "@/lib/orders";

export function OfferForm({
  order,
}: {
  order: Pick<Order, "id" | "extras" | "previewSvg" | "photoPath" | "email" | "draft">;
}) {
  const [duration, setDuration] = useState<DurationId>(DEFAULT_DURATION);
  const expressOk = isExpressOpen();
  const expressCopy = expressOfferCopy();
  const mustExpress = expressShouldPreselect();
  const [extras, setExtras] = useState(() => extrasFromQuestionnaire(order.extras, { expressPreselect: mustExpress }));
  const [immediate, setImmediate] = useState(false);
  const [waive, setWaive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const closed = isFunnelClosed();
  const gift = Boolean(order.draft?.voucherCode);
  const extraKids = showUpsells() ? order.draft?.extraKids || 0 : 0;
  const chargedExpress = Boolean(showUpsells() && (extras.express || mustExpress) && expressOk);
  const effectiveExtras = showUpsells()
    ? {
        ...extras,
        extraPerson: extraKids > 0 || extras.extraPerson,
        express: chargedExpress,
      }
    : { song: false, book: false, letter: false, extraPerson: false, express: false };
  const total = gift ? 0 : computeTotalCents(duration, effectiveExtras, extraKids);
  const questionnaireYes = Boolean(order.extras.song || order.extras.book);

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
          extraKids,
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

  function durationCard(id: DurationId) {
    const offer = DURATIONS[id];
    const selected = duration === id;
    return (
      <label
        key={id}
        className={`block cursor-pointer rounded-3xl border p-4 ${selected ? "border-primary bg-card ring-2 ring-primary" : "border-border bg-card"}`}
      >
        <input
          type="radio"
          name="duration"
          className="sr-only"
          data-testid={`duration-${id}`}
          checked={selected}
          onChange={() => setDuration(id)}
        />
        <span className="font-medium">
          {offer.minutesLabel} — {euros(offer.priceCents)}
        </span>
        <span className="mt-1 block text-sm text-muted-foreground">{offer.pitch}</span>
      </label>
    );
  }

  return (
    <div className="space-y-6">
      <FilmPromiseBanner testId="film-promise-checkout" />
      <p
        className="rounded-3xl border border-border bg-card px-4 py-3 text-sm font-medium"
        data-testid="offer-guarantee"
      >
        Aperçu gratuit · Satisfait ou on refait le film
      </p>
      <fieldset className="space-y-3">
        <legend className="font-serif text-2xl">Durée</legend>
        {FILM_DURATIONS.map((id) => durationCard(id))}
        {showUpsells() ? durationCard("pack") : null}
      </fieldset>

      {showUpsells() ? (
      <fieldset className="space-y-3">
        <legend className="font-serif text-2xl">Options</legend>
        <p className="text-sm text-muted-foreground">
          {questionnaireYes
            ? "Vous avez dit oui au questionnaire : nous pré-cochons chanson et livre. Vous pouvez les retirer."
            : "Vous ne cochez rien par défaut : vous ajoutez seulement ce que vous voulez."}
        </p>
        {expressCopy.banner ? (
          <p className="rounded-3xl border border-primary bg-card p-4 text-sm" data-testid="express-banner">
            {expressCopy.banner}
          </p>
        ) : null}
        {(Object.keys(EXTRAS) as ExtraId[])
          .filter((id) => !(duration === "pack" && (id === "song" || id === "book")))
          .map((id) => {
            const isExpress = id === "express";
            const locked = isExpress && (mustExpress || !expressOk);
            return (
              <label key={id} className="flex cursor-pointer items-start gap-3 rounded-3xl border border-border p-4">
                <input
                  type="checkbox"
                  className="mt-0.5 h-11 w-11 shrink-0"
                  data-testid={`extra-${id}`}
                  checked={Boolean(isExpress ? chargedExpress || extras.express : extras[id])}
                  disabled={locked}
                  onChange={() => toggle(id)}
                />
                <span>
                  <span className="font-medium">
                    {EXTRAS[id].label} — {euros(EXTRAS[id].priceCents)}
                    {id === "extraPerson" && extraKids > 1 ? ` × ${extraKids}` : ""}
                  </span>
                  <span className="mt-1 block text-sm text-muted-foreground">
                    {isExpress ? expressCopy.hint : EXTRAS[id].pitch}
                  </span>
                </span>
              </label>
            );
          })}
      </fieldset>
      ) : null}

      <p className="font-serif text-3xl" data-testid="offer-total">
        Total {euros(total)} TTC
      </p>
      {gift ? (
        <p className="text-sm" data-testid="offer-gift">
          Bon cadeau appliqué. Rien à payer.
        </p>
      ) : null}
      <p className="text-sm text-muted-foreground">{COMPANY.vatIncluded}.</p>
      {gift ? (
        <p className="text-base leading-snug text-foreground" data-testid="offer-payment-note">
          Le bon cadeau règle cette commande. En cliquant, vous lancez le film, sans paiement Stripe.
        </p>
      ) : (
        <p className="text-base leading-snug text-foreground" data-testid="offer-payment-note">
          Vous payez une fois. En cliquant, vous commandez avec obligation de payer. Carte, Apple Pay ou Google Pay sur la page Stripe (Klarna / PayPal selon le compte).
        </p>
      )}
      {gift ? null : <PaymentMarks />}
      {closed ? (
        <p className="text-sm text-primary" data-testid="offer-closed">
          {CLOSED_ERROR}
        </p>
      ) : null}
      <p className="text-sm text-muted-foreground" data-testid="offer-calendar">
        {ORDER_DEADLINE.longLabel}. {GUARANTEE.label}. {FILM_PROMISE.banner}.
      </p>

      <label className="flex items-start gap-3 text-sm">
        <input
          type="checkbox"
          className="mt-0.5 h-11 w-11 shrink-0"
          data-testid="consent-immediate"
          checked={immediate}
          onChange={(e) => setImmediate(e.target.checked)}
        />
        <span>
          Je demande que vous lanciez tout de suite la production de mon conte personnalisé (scénario, images, film).
        </span>
      </label>
      <label className="flex items-start gap-3 text-sm">
        <input
          type="checkbox"
          className="mt-0.5 h-11 w-11 shrink-0"
          data-testid="consent-waive"
          checked={waive}
          onChange={(e) => setWaive(e.target.checked)}
        />
        <span>
          Je reconnais perdre mon droit de rétractation légal une fois que vous avez entièrement fourni le contenu
          numérique, parce que vous confectionnez le film selon mes spécifications. La garantie « satisfait ou
          refait, sinon remboursé » sous 14 jours après livraison, avec 1 retouche incluse, reste.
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
        {busy ? "Redirection…" : gift ? "Lancer le film avec le bon cadeau" : "Commander avec obligation de paiement"}
      </button>
    </div>
  );
}
