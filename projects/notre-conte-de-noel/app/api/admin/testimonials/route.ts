import { isAdminRequest } from "@/lib/admin-auth";
import { readRequestJson, withJson } from "@/lib/http";
import { assertImageFile, storePhoto } from "@/lib/photos";
import {
  createTestimonial,
  deleteTestimonial,
  listTestimonials,
  saveTestimonial,
  validateTestimonial,
  type TestimonialInput,
} from "@/lib/testimonials";

export const runtime = "nodejs";

async function requireAdmin() {
  if (!(await isAdminRequest())) {
    return Response.json({ error: "Non autorisé." }, { status: 401 });
  }
  return null;
}

export const GET = withJson(async () => {
  const denied = await requireAdmin();
  if (denied) return denied;
  return Response.json({ ok: true, testimonials: await listTestimonials() });
});

async function readInput(request: Request): Promise<{ input: TestimonialInput } | { response: Response }> {
  const type = request.headers.get("content-type") || "";
  if (type.includes("multipart/form-data")) {
    const form = await request.formData().catch(() => null);
    if (!form) return { response: Response.json({ error: "Requête illisible." }, { status: 400 }) };
    const file = form.get("photo");
    let photoPath: string | null = String(form.get("photoPath") || "") || null;
    if (file instanceof File && file.size > 0) {
      const problem = assertImageFile(file.type || "application/octet-stream", file.size);
      if (problem) return { response: Response.json({ error: problem }, { status: 400 }) };
      const stored = await storePhoto({
        buffer: Buffer.from(await file.arrayBuffer()),
        contentType: file.type || "image/jpeg",
        filename: file.name || "testeur.jpg",
      });
      photoPath = stored.path;
    }
    return {
      input: {
        firstName: String(form.get("firstName") || ""),
        city: String(form.get("city") || "") || null,
        rating: Number(form.get("rating")),
        body: String(form.get("body") || ""),
        photoPath,
        consent: form.get("consent") === "true" || form.get("consent") === "on",
        published: form.get("published") === "true" || form.get("published") === "on",
      },
    };
  }
  const parsed = await readRequestJson<TestimonialInput & { id?: string }>(request);
  if (!parsed.ok) return { response: parsed.response };
  return { input: parsed.value };
}

export const POST = withJson(async (request: Request) => {
  const denied = await requireAdmin();
  if (denied) return denied;
  const read = await readInput(request);
  if ("response" in read) return read.response;
  const error = validateTestimonial(read.input);
  if (error) return Response.json({ error }, { status: 400 });
  const item = await saveTestimonial(createTestimonial(read.input));
  return Response.json({ ok: true, testimonial: item });
});

export const PATCH = withJson(async (request: Request) => {
  const denied = await requireAdmin();
  if (denied) return denied;
  const parsed = await readRequestJson<TestimonialInput & { id?: string }>(request);
  if (!parsed.ok) return parsed.response;
  const id = parsed.value.id;
  if (!id) return Response.json({ error: "Avis introuvable." }, { status: 400 });
  const current = (await listTestimonials()).find((item) => item.id === id);
  if (!current) return Response.json({ error: "Avis introuvable." }, { status: 404 });
  const next = {
    ...current,
    firstName: parsed.value.firstName ?? current.firstName,
    city: parsed.value.city === undefined ? current.city : parsed.value.city,
    rating: parsed.value.rating ?? current.rating,
    body: parsed.value.body ?? current.body,
    photoPath: parsed.value.photoPath === undefined ? current.photoPath : parsed.value.photoPath,
    consent: parsed.value.consent ?? current.consent,
    published: parsed.value.published ?? current.published,
  };
  const error = validateTestimonial(next);
  if (error) return Response.json({ error }, { status: 400 });
  return Response.json({ ok: true, testimonial: await saveTestimonial(next) });
});

export const DELETE = withJson(async (request: Request) => {
  const denied = await requireAdmin();
  if (denied) return denied;
  const parsed = await readRequestJson<{ id?: string }>(request);
  if (!parsed.ok) return parsed.response;
  if (!parsed.value.id) return Response.json({ error: "Avis introuvable." }, { status: 400 });
  await deleteTestimonial(parsed.value.id);
  return Response.json({ ok: true });
});
