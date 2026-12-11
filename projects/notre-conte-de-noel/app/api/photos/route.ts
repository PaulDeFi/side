import { readFile } from "node:fs/promises";
import path from "node:path";
import { PHOTO_BUCKET } from "@/lib/photos";

export async function GET(request: Request) {
  const key = new URL(request.url).searchParams.get("path");
  if (!key || key.includes("..") || key.startsWith("/")) {
    return Response.json({ error: "Chemin invalide." }, { status: 400 });
  }
  if (process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    const { getSupabase } = await import("@/lib/supabase");
    const sb = getSupabase();
    const { data, error } = await sb.storage.from(PHOTO_BUCKET).download(key);
    if (error || !data) return Response.json({ error: "Photo introuvable." }, { status: 404 });
    const buf = Buffer.from(await data.arrayBuffer());
    return new Response(buf, { headers: { "Content-Type": data.type || "image/jpeg", "Cache-Control": "private, max-age=300" } });
  }
  try {
    const buf = await readFile(path.join(process.cwd(), ".data", "photos", key));
    return new Response(buf, { headers: { "Content-Type": "image/jpeg", "Cache-Control": "private, max-age=300" } });
  } catch {
    return Response.json({ error: "Photo introuvable." }, { status: 404 });
  }
}
