import { PHOTO_BUCKET, readPhoto } from "@/lib/photos";
import { supabaseConfigured } from "@/lib/storage";
import { withJson } from "@/lib/http";

export const GET = withJson(async (request: Request) => {
  const key = new URL(request.url).searchParams.get("path");
  if (!key || key.includes("..") || key.startsWith("/")) {
    return Response.json({ error: "Chemin invalide." }, { status: 400 });
  }
  if (supabaseConfigured()) {
    const { getSupabase } = await import("@/lib/supabase");
    const sb = getSupabase();
    const { data, error } = await sb.storage.from(PHOTO_BUCKET).download(key);
    if (error || !data) return Response.json({ error: "Photo introuvable." }, { status: 404 });
    const buf = Buffer.from(await data.arrayBuffer());
    return new Response(buf, {
      headers: { "Content-Type": data.type || "image/jpeg", "Cache-Control": "private, max-age=300" },
    });
  }
  const buf = await readPhoto(key);
  if (!buf) return Response.json({ error: "Photo introuvable." }, { status: 404 });
  return new Response(new Uint8Array(buf), {
    headers: { "Content-Type": "image/jpeg", "Cache-Control": "private, max-age=300" },
  });
});
