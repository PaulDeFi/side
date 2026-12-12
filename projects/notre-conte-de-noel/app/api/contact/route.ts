import { BRAND } from "@/lib/brand";
import { isValidEmail } from "@/lib/funnel";
import { sendMail } from "@/lib/email";
import { CLIENT_ERROR, readRequestJson, withJson } from "@/lib/http";
import { isOrderId } from "@/lib/orders";
import {
  allowContactHit,
  clientIp,
  RATE_LIMITED,
  turnstileEnabled,
  verifyTurnstile,
} from "@/lib/rate-limit";

const MAX_MESSAGE = 4000;
const MAX_EMAIL = 200;

function escapeText(value: string): string {
  return value.replace(/[<>&]/g, (ch) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;" })[ch] ?? ch);
}

export const POST = withJson(async (request: Request) => {
  const ip = clientIp(request);
  if (!(await allowContactHit(ip))) {
    return Response.json({ error: RATE_LIMITED }, { status: 429 });
  }
  const parsed = await readRequestJson<{
    email?: string;
    orderId?: string;
    message?: string;
    turnstileToken?: string;
  }>(request);
  if (!parsed.ok) return parsed.response;
  const body = parsed.value;
  if (!(await verifyTurnstile(body.turnstileToken, ip))) {
    return Response.json({ error: "Vérification anti-robot refusée." }, { status: 403 });
  }
  const email = (body.email ?? "").trim().toLowerCase().slice(0, MAX_EMAIL);
  const orderIdRaw = (body.orderId ?? "").trim();
  const orderId = isOrderId(orderIdRaw) ? orderIdRaw : "";
  const message = (body.message ?? "").trim();
  if (!isValidEmail(email)) return Response.json({ error: "Indiquez un e-mail valide." }, { status: 400 });
  if (message.length < 8) return Response.json({ error: "Écrivez votre demande en quelques phrases." }, { status: 400 });
  if (message.length > MAX_MESSAGE) {
    return Response.json({ error: "Message trop long." }, { status: 400 });
  }

  const receivedAt = new Date().toLocaleString("fr-FR", { timeZone: "Europe/Paris" });
  const safeMessage = escapeText(message);
  const safeOrder = escapeText(orderId || "non indiqué");
  const toPaul = await sendMail({
    to: BRAND.email,
    subject: `Demande client — ${BRAND.name}`,
    text: `Reçue le ${receivedAt}\nDe : ${email}\nCommande : ${orderId || "non indiqué"}\nTurnstile : ${turnstileEnabled() ? "ok" : "off"}\n\n${message}`,
    html: `<p>Reçue le ${escapeText(receivedAt)}</p><p>De : ${escapeText(email)}</p><p>Commande : ${safeOrder}</p><p>${safeMessage.replaceAll("\n", "<br/>")}</p>`,
  });
  const toClient = await sendMail({
    to: email,
    subject: `Nous avons bien reçu votre message — ${BRAND.name}`,
    text: `Bonjour,\n\nNous avons bien reçu votre message le ${receivedAt}. Nous vous répondrons à l'adresse indiquée.\n\n${BRAND.name}\n${BRAND.email}`,
    html: `<p>Bonjour,</p><p>Nous avons bien reçu votre message le <strong>${escapeText(receivedAt)}</strong>. Nous vous répondrons à l'adresse indiquée.</p>`,
  });
  if (!toPaul.ok) return Response.json({ error: CLIENT_ERROR }, { status: 502 });
  return Response.json({ ok: true, receivedAt, ack: toClient.ok });
});
