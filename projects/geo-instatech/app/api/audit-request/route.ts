import path from "node:path";
import { appendAuditRequest, parseAuditRequest } from "@/lib/audit-request";
import { sendAuditRequest } from "@/lib/send-audit-request";

const MAX_BODY = 8192;
const FAILED = "Réessayez dans un moment.";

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

  const parsed = parseAuditRequest(payload);
  if (!parsed.ok) {
    return Response.json({ error: parsed.message }, { status: 400 });
  }

  const at = new Date();
  let saved = false;
  try {
    await appendAuditRequest(path.join(process.cwd(), "outreach"), parsed.request, at);
    saved = true;
  } catch (error) {
    console.error("audit request file", error instanceof Error ? error.message : "failed");
  }

  const password = process.env.INSTATECH_SMTP_PASSWORD;
  let mailed = false;
  if (password) {
    try {
      await sendAuditRequest(parsed.request, password);
      mailed = true;
    } catch (error) {
      console.error("audit request mail", error instanceof Error ? error.message : "failed");
    }
  } else {
    console.error("audit request mail skipped: INSTATECH_SMTP_PASSWORD absent");
  }

  if (!saved && !mailed) {
    console.error(
      `audit request lost site=${parsed.request.site} email=${parsed.request.email} at=${at.toISOString()}`,
    );
    return Response.json({ error: FAILED }, { status: 503 });
  }

  return Response.json({ ok: true, email: parsed.request.email });
}
