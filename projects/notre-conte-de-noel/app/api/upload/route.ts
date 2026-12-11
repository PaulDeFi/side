import { assertImageFile, storePhoto } from "@/lib/photos";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) {
    return Response.json({ error: "Aucune photo reçue." }, { status: 400 });
  }
  const problem = assertImageFile(file.type || "application/octet-stream", file.size);
  if (problem) return Response.json({ error: problem }, { status: 400 });
  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const stored = await storePhoto({
      buffer,
      contentType: file.type || "image/jpeg",
      filename: file.name || "photo.jpg",
    });
    return Response.json({
      ok: true,
      path: stored.path,
      name: file.name,
      backend: stored.backend,
    });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Stockage photo indisponible." },
      { status: 500 },
    );
  }
}
