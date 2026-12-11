import { Resend } from "resend";
import { BRAND, SITE_URL } from "./brand.ts";
import { giftCardPath, type Order } from "./orders.ts";
import { euros } from "./pricing.ts";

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
}

export function confirmationEmail(order: Order): { subject: string; html: string; text: string } {
  const subject = `Commande confirmée — ${BRAND.name}`;
  if (order.productKind === "voucher") {
    const cardUrl = `${SITE_URL}${giftCardPath(order)}`;
    const text = `Bonjour ${order.draft.buyerFirstName || ""},

Nous avons bien reçu votre bon cadeau (${euros(order.amountCents)} TTC).
Numéro : ${order.id}

Télécharger la carte cadeau : ${cardUrl}

${BRAND.name}
${BRAND.email}`;
    const html = `<p>Bonjour ${escapeHtml(order.draft.buyerFirstName || "")},</p>
<p>Nous avons bien reçu votre bon cadeau (<strong>${euros(order.amountCents)} TTC</strong>).</p>
<p>Numéro : <code>${escapeHtml(order.id)}</code></p>
<p><a href="${cardUrl}">Télécharger la carte cadeau</a></p>`;
    return { subject, html, text };
  }
  const scenarioUrl = `${SITE_URL}/commande/${order.id}/scenario?token=${encodeURIComponent(order.customerToken)}`;
  const text = `Bonjour ${order.draft.buyerFirstName || ""},

Nous avons bien reçu votre commande (${euros(order.amountCents)} TTC).
Numéro : ${order.id}

Prochaine étape : un scénario à relire sous 24 h (1 retouche gratuite). Le film part après votre validation, puis une relecture humaine. Livraison garantie avant le 24 décembre à 12 h pour une commande standard.

Voir le scénario : ${scenarioUrl}

Satisfait ou refait, sinon remboursé sous 14 jours après livraison.

${BRAND.name}
${BRAND.email}`;
  const html = `<p>Bonjour ${escapeHtml(order.draft.buyerFirstName || "")},</p>
<p>Nous avons bien reçu votre commande (<strong>${euros(order.amountCents)} TTC</strong>).</p>
<p>Numéro : <code>${escapeHtml(order.id)}</code></p>
<p>Prochaine étape : un scénario à relire sous 24 h (1 retouche gratuite). Le film part après votre validation, puis une relecture humaine. Livraison garantie avant le 24 décembre à 12 h pour une commande standard.</p>
<p><a href="${scenarioUrl}">Voir le scénario</a></p>
<p>Satisfait ou refait, sinon remboursé sous 14 jours après livraison.</p>`;
  return { subject, html, text };
}

export function statusEmail(order: Order, message: string): { subject: string; html: string; text: string } {
  const subject = `Votre conte — ${order.status.replaceAll("_", " ")}`;
  const text = `${message}\n\nCommande ${order.id}\n${SITE_URL}/commande/${order.id}/scenario?token=${order.customerToken}`;
  const html = `<p>${escapeHtml(message)}</p><p>Commande <code>${escapeHtml(order.id)}</code></p>`;
  return { subject, html, text };
}

export function deliveryEmail(order: Order): { subject: string; html: string; text: string } {
  const url = `${SITE_URL}/film/${order.id}?token=${order.customerToken}`;
  const subject = `Votre conte est prêt — ${BRAND.name}`;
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
