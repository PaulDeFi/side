import { Resend } from "resend";
import { BRAND, FILM_PROMISE, SITE_URL } from "./brand.ts";
import { helloLine } from "./greeting.ts";
import { giftCardPath, type Order } from "./orders.ts";
import { euros } from "./pricing.ts";
import { statusLabel } from "./status-labels.ts";
import { voucherRedeemPath } from "./vouchers.ts";

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function fromAddress(): string {
  return process.env.EMAIL_FROM || BRAND.email;
}

function client(): Resend | null {
  if (!process.env.RESEND_API_KEY) return null;
  return new Resend(process.env.RESEND_API_KEY);
}

export async function sendMail(params: {
  to: string;
  subject: string;
  html: string;
  text: string;
}): Promise<{ ok: boolean; detail: string }> {
  try {
    const resend = client();
    if (!resend) {
      console.info("[email:dry-run]", params.subject, params.to);
      return { ok: true, detail: "RESEND_API_KEY absente : e-mail non envoyé (dry-run)." };
    }
    const { error } = await resend.emails.send({
      from: `${BRAND.name} <${fromAddress()}>`,
      to: params.to,
      replyTo: process.env.EMAIL_REPLY_TO || BRAND.email,
      subject: params.subject,
      html: params.html,
      text: params.text,
    });
    if (error) return { ok: false, detail: error.message };
    return { ok: true, detail: "envoyé" };
  } catch (error) {
    const detail = error instanceof Error ? error.message : "erreur e-mail";
    console.error("[email]", detail);
    return { ok: false, detail };
  }
}

export function confirmationEmail(order: Order): { subject: string; html: string; text: string } {
  const subject = `Commande confirmée — ${BRAND.name}`;
  const hello = helloLine(order.draft.buyerFirstName);
  if (order.productKind === "voucher") {
    const cardUrl = `${SITE_URL}${giftCardPath(order)}`;
    const redeemUrl = `${SITE_URL}${voucherRedeemPath(order.voucherCode)}`;
    const text = `${hello}

Nous avons bien reçu votre bon cadeau (${euros(order.amountCents)} TTC).
Numéro : ${order.id}
Code : ${order.voucherCode}

Le destinataire crée le film avant le 21 décembre, 23 h 59 :
${redeemUrl}

Télécharger la carte cadeau (QR) : ${cardUrl}

${BRAND.name}
${BRAND.email}`;
    const html = `<p>${escapeHtml(hello)}</p>
<p>Nous avons bien reçu votre bon cadeau (<strong>${euros(order.amountCents)} TTC</strong>).</p>
<p>Numéro : <code>${escapeHtml(order.id)}</code> — code : <code>${escapeHtml(order.voucherCode)}</code></p>
<p>Le destinataire crée le film avant le 21 décembre, 23 h 59 : <a href="${redeemUrl}">ouvrir le questionnaire</a>.</p>
<p><a href="${cardUrl}">Télécharger la carte cadeau</a></p>`;
    return { subject, html, text };
  }
  const scenarioUrl = `${SITE_URL}/commande/${order.id}/scenario?token=${encodeURIComponent(order.customerToken)}`;
  const aideUrl = `${SITE_URL}/aide`;
  const text = `${hello}

Nous avons bien reçu votre commande (${euros(order.amountCents)} TTC).
Numéro : ${order.id}

${FILM_PROMISE.delivery}. Un humain relit le film avant envoi.

${FILM_PROMISE.retouch}, gratuite. Pour la demander, répondez à cet e-mail ou écrivez à ${BRAND.email} avec votre numéro de commande. Aide : ${aideUrl}

Voir le scénario : ${scenarioUrl}

Satisfait ou refait, sinon remboursé sous 14 jours après livraison.

${BRAND.name}
${BRAND.email}`;
  const html = `<p>${escapeHtml(hello)}</p>
<p>Nous avons bien reçu votre commande (<strong>${euros(order.amountCents)} TTC</strong>).</p>
<p>Numéro : <code>${escapeHtml(order.id)}</code></p>
<p>${escapeHtml(FILM_PROMISE.delivery)}. Un humain relit le film avant envoi.</p>
<p>${escapeHtml(FILM_PROMISE.retouch)}, gratuite. Pour la demander, répondez à cet e-mail ou écrivez à <a href="mailto:${BRAND.email}">${escapeHtml(BRAND.email)}</a> avec votre numéro de commande. <a href="${aideUrl}">Aide</a>.</p>
<p><a href="${scenarioUrl}">Voir le scénario</a></p>
<p>Satisfait ou refait, sinon remboursé sous 14 jours après livraison.</p>`;
  return { subject, html, text };
}

export function statusEmail(order: Order, message: string): { subject: string; html: string; text: string } {
  const label = statusLabel(order.status);
  const subject = `${label} — ${BRAND.name}`;
  const text = `${helloLine(order.draft.buyerFirstName)}\n\n${message}\n\nStatut : ${label}\nCommande ${order.id}\n${SITE_URL}/commande/${order.id}/scenario?token=${order.customerToken}`;
  const html = `<p>${escapeHtml(helloLine(order.draft.buyerFirstName))}</p><p>${escapeHtml(message)}</p><p>Statut : ${escapeHtml(label)}</p><p>Commande <code>${escapeHtml(order.id)}</code></p>`;
  return { subject, html, text };
}

export function deliveryEmail(order: Order): { subject: string; html: string; text: string } {
  const url = `${SITE_URL}/film/${order.id}?token=${order.customerToken}`;
  const subject = `Votre film est prêt — ${BRAND.name}`;
  const text = `Il est temps de baisser la lumière.\n\nRegarder le film : ${url}\n\nFilm généré par IA, usage privé. Conservé ${process.env.FILM_RETENTION_DAYS || 365} jours.`;
  const html = `<p>Il est temps de baisser la lumière.</p><p><a href="${url}">Ouvrir le film</a></p><p>Film généré par IA, usage privé.</p>`;
  return { subject, html, text };
}

export function previewEmail(order: Order): { subject: string; html: string; text: string } {
  const url = `${SITE_URL}/apercu?id=${order.id}`;
  const subject = `Votre affiche — ${BRAND.name}`;
  const text = `Voici le lien vers votre affiche : ${url}\nElle n'engage pas de paiement.`;
  const html = `<p>Voici <a href="${url}">votre affiche</a>. Elle n'engage pas de paiement.</p>`;
  return { subject, html, text };
}
