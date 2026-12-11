import { BRAND } from "@/lib/brand";
import { isValidEmail } from "@/lib/funnel";
import { sendMail } from "@/lib/email";

function escapeText(value: string): string {
  return value.replace(/[<>&]/g, (ch) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;" })[ch] ?? ch);
}

export async function POST(request: Request) {
  let body: { email?: string; orderId?: string; message?: string };
  try {
    body = (await request.json()) as { email?: string; orderId?: string; message?: string };
  } catch {
    return Response.json({ error: "Requête illisible." }, { status: 400 });
  }
  const email = (body.email ?? "").trim().toLowerCase();
  const orderId = (body.orderId ?? "").trim();
  const message = (body.message ?? "").trim();
  if (!isValidEmail(email)) return Response.json({ error: "Indiquez un e-mail valide." }, { status: 400 });
  if (message.length < 8) return Response.json({ error: "Écrivez votre demande en quelques phrases." }, { status: 400 });

  const receivedAt = new Date().toLocaleString("fr-FR", { timeZone: "Europe/Paris" });
  const safeMessage = escapeText(message);
  const safeOrder = escapeText(orderId || "non indiqué");
  const toPaul = await sendMail({
    to: BRAND.email,
    subject: `Demande client — ${BRAND.name}`,
    text: `Reçue le ${receivedAt}\nDe : ${email}\nCommande : ${orderId || "non indiqué"}\n\n${message}`,
    html: `<p>Reçue le ${escapeText(receivedAt)}</p><p>De : ${escapeText(email)}</p><p>Commande : ${safeOrder}</p><p>${safeMessage.replaceAll("\n", "<br/>")}</p>`,
  });
  const toClient = await sendMail({
    to: email,
    subject: `Nous avons bien reçu votre message — ${BRAND.name}`,
    text: `Bonjour,\n\nNous avons reçu votre demande le ${receivedAt}. Nous répondons à ${email}.\nCommande : ${orderId || "non indiqué"}.\n\n${BRAND.name}\n${BRAND.email}`,
    html: `<p>Bonjour,</p><p>Nous avons reçu votre demande le <strong>${escapeText(receivedAt)}</strong>. Nous répondons à ${escapeText(email)}.</p><p>Commande : ${safeOrder}.</p>`,
  });
  if (!toPaul.ok) return Response.json({ error: toPaul.detail }, { status: 502 });
  return Response.json({ ok: true, receivedAt, ack: toClient.ok });
}
