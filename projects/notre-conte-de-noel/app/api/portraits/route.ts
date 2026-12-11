import { EMPTY_DRAFT, type Draft, type PortraitRole } from "@/lib/funnel";
import { withJson, readRequestJson } from "@/lib/http";
import { composeCharacterPortrait, posterPublicUrl } from "@/lib/poster";

export const POST = withJson(async (request: Request) => {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const parsed = await readRequestJson<{ draft?: Draft; role?: PortraitRole; name?: string }>(request);
  if (!parsed.ok) return parsed.response;
  const role = parsed.value.role;
  const name = (parsed.value.name || "").trim();
  if (role !== "recipient" && role !== "buyer" && role !== "pet") {
    return Response.json({ error: "Personnage inconnu." }, { status: 400 });
  }
  if (!name) return Response.json({ error: "Indiquez le prénom du personnage." }, { status: 400 });
  const draft = {
    ...EMPTY_DRAFT,
    ...parsed.value.draft,
    extras: { ...EMPTY_DRAFT.extras, ...parsed.value.draft?.extras },
    portraits: { ...parsed.value.draft?.portraits },
  };
  const poster = await composeCharacterPortrait({ draft, role, name, ip });
  return Response.json({
    path: poster.path,
    url: poster.path ? posterPublicUrl(poster.path) : undefined,
    svg: poster.svg,
    kind: poster.kind,
    detail: poster.detail,
  });
});
