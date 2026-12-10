import { normalizeDomain } from "@/lib/audit-lookup";
import { visibilityReport } from "@/lib/visibility-check";

const MAX_BODY = 8192;

export async function POST(request: Request) {
  const declared = Number(request.headers.get("content-length") ?? 0);
  if (Number.isFinite(declared) && declared > MAX_BODY) {
    return Response.json({ error: "Indiquez un site web." }, { status: 400 });
  }

  let raw: string;
  try {
    raw = await request.text();
  } catch {
    return Response.json({ error: "Indiquez un site web." }, { status: 400 });
  }
  if (raw.length > MAX_BODY) {
    return Response.json({ error: "Indiquez un site web." }, { status: 400 });
  }

  let payload: unknown;
  try {
    payload = JSON.parse(raw);
  } catch {
    return Response.json({ error: "Indiquez un site web." }, { status: 400 });
  }

  const website = readWebsite(payload);
  const host = website ? normalizeDomain(website) : null;
  if (!host) {
    return Response.json({ error: "Indiquez un site web." }, { status: 400 });
  }

  return Response.json(visibilityReport(host));
}

function readWebsite(payload: unknown): string | null {
  if (typeof payload !== "object" || payload === null || !("website" in payload)) return null;
  const website = payload.website;
  return typeof website === "string" ? website : null;
}
