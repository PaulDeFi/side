import { createOrderInput, saveOrder } from "@/lib/orders";
import { previewEmail, sendMail } from "@/lib/email";
import { EMPTY_DRAFT, isValidEmail, type Draft } from "@/lib/funnel";
import { composePreviewPoster, posterPublicUrl } from "@/lib/poster";
import { buildPosterSvg } from "@/lib/preview";
import { allowPreviewHit, verifyTurnstile } from "@/lib/rate-limit";
import { EMPTY_UTM, normalizeUtm, type Utm } from "@/lib/utm";

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!(await allowPreviewHit(ip))) {
    return Response.json({ error: "Trop d'aperçus aujourd'hui depuis cette adresse." }, { status: 429 });
  }

  let body: { draft?: Draft; utm?: Utm; turnstileToken?: string };
  try {
    body = (await request.json()) as { draft?: Draft; utm?: Utm; turnstileToken?: string };
  } catch {
    return Response.json({ error: "Requête illisible." }, { status: 400 });
  }

  if (!(await verifyTurnstile(body.turnstileToken, ip))) {
    return Response.json({ error: "Vérification anti-robot refusée." }, { status: 403 });
  }

  const draft = {
    ...EMPTY_DRAFT,
    ...body.draft,
    extras: { ...EMPTY_DRAFT.extras, ...body.draft?.extras },
  };
  if (!isValidEmail(draft.email) || !draft.previewOptIn) {
    return Response.json({ error: "E-mail et consentement d'affiche requis." }, { status: 400 });
  }
  if (draft.emailConfirm && draft.emailConfirm.trim().toLowerCase() !== draft.email.trim().toLowerCase()) {
    return Response.json({ error: "Les deux e-mails ne correspondent pas." }, { status: 400 });
  }
  if (draft.hasPhoto && !draft.photoConsent) {
    return Response.json({ error: "Consentement photo manquant." }, { status: 400 });
  }

  const previewSvg = buildPosterSvg(draft);
  const poster = await composePreviewPoster({ draft, svg: previewSvg, ip });

  const order = createOrderInput({
    email: draft.email,
    draft,
    extras: draft.extras,
    utm: normalizeUtm({ ...EMPTY_UTM, ...body.utm }),
    previewSvg,
    previewImageUrl: poster.path ? posterPublicUrl(poster.path) : undefined,
    clientIp: ip,
    userAgent: request.headers.get("user-agent") || undefined,
  });
  await saveOrder(order);
  const mail = previewEmail(order);
  await sendMail({ to: order.email, ...mail });
  return Response.json({
    id: order.id,
    poster: poster.kind,
    detail: poster.detail,
  });
}
