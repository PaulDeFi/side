import { createOrderInput, findRecentPreview, saveOrder } from "@/lib/orders";
import { generateStoryPreview } from "@/lib/chapters";
import { previewEmail, sendMail } from "@/lib/email";
import { EMPTY_DRAFT, isValidEmail, type Draft } from "@/lib/funnel";
import { readRequestJson, withJson } from "@/lib/http";
import { composePreviewPoster, posterPublicUrl } from "@/lib/poster";
import { buildPosterSvg } from "@/lib/preview";
import { allowPreviewHit, verifyTurnstile } from "@/lib/rate-limit";
import { EMPTY_UTM, normalizeUtm, type Utm } from "@/lib/utm";

export const POST = withJson(async (request: Request) => {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!(await allowPreviewHit(ip))) {
    return Response.json({ error: "Trop d'aperçus aujourd'hui depuis cette adresse." }, { status: 429 });
  }

  const parsed = await readRequestJson<{ draft?: Draft; utm?: Utm; turnstileToken?: string }>(request);
  if (!parsed.ok) return parsed.response;
  const body = parsed.value;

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

  const existing = await findRecentPreview(draft.email, draft);
  if (existing) {
    return Response.json({
      id: existing.id,
      poster: existing.previewImageUrl ? "ai" : "template",
      detail: "aperçu déjà créé",
    });
  }

  const previewSvg = buildPosterSvg(draft);
  const poster = await composePreviewPoster({ draft, svg: previewSvg, ip });
  const storyPreview = await generateStoryPreview(draft);

  const order = createOrderInput({
    email: draft.email,
    draft,
    extras: {
      song: Boolean(draft.extras.song),
      book: Boolean(draft.extras.book),
      letter: Boolean(draft.extras.letter),
      extraPerson: Boolean(draft.extraKids) || Boolean(draft.extras.extraPerson),
      express: false,
    },
    utm: normalizeUtm({ ...EMPTY_UTM, ...body.utm }),
    previewSvg,
    previewImageUrl: poster.path ? posterPublicUrl(poster.path) : undefined,
    storyPreview,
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
});
