import { randomUUID } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { CLIENT_ERROR } from "./http.ts";
import { ensureDataDir, supabaseConfigured, warnIfNoSupabase } from "./storage.ts";

export type Testimonial = {
  id: string;
  firstName: string;
  city: string | null;
  rating: number;
  body: string;
  photoPath: string | null;
  consent: boolean;
  published: boolean;
  createdAt: string;
  updatedAt: string;
};

export type TestimonialInput = {
  firstName?: string;
  city?: string | null;
  rating?: number;
  body?: string;
  photoPath?: string | null;
  consent?: boolean;
  published?: boolean;
};

function supabaseEnabled(): boolean {
  return supabaseConfigured();
}

export function parseRating(value: unknown): number | null {
  const n = typeof value === "string" ? Number(value) : typeof value === "number" ? value : NaN;
  if (!Number.isInteger(n) || n < 1 || n > 5) return null;
  return n;
}

export function validateTestimonial(input: TestimonialInput): string | null {
  const firstName = (input.firstName || "").trim();
  if (firstName.length < 2) return "Indiquez le prénom du testeur.";
  if (firstName.length > 40) return "Prénom trop long.";
  const body = (input.body || "").trim();
  if (body.length < 12) return "L'avis est trop court.";
  if (body.length > 800) return "L'avis est trop long.";
  if (parseRating(input.rating) === null) return "La note va de 1 à 5.";
  const city = (input.city || "").trim();
  if (city.length > 60) return "Ville trop longue.";
  return null;
}

export function createTestimonial(input: TestimonialInput, now = new Date().toISOString()): Testimonial {
  const error = validateTestimonial(input);
  if (error) throw new Error(error);
  return {
    id: randomUUID(),
    firstName: (input.firstName || "").trim(),
    city: (input.city || "").trim() || null,
    rating: parseRating(input.rating) as number,
    body: (input.body || "").trim(),
    photoPath: input.photoPath || null,
    consent: Boolean(input.consent),
    published: Boolean(input.published),
    createdAt: now,
    updatedAt: now,
  };
}

function fromRow(row: Record<string, unknown>): Testimonial {
  return {
    id: String(row.id),
    firstName: String(row.first_name ?? ""),
    city: row.city ? String(row.city) : null,
    rating: Number(row.rating ?? 0),
    body: String(row.body ?? ""),
    photoPath: row.photo_path ? String(row.photo_path) : null,
    consent: Boolean(row.consent),
    published: Boolean(row.published),
    createdAt: String(row.created_at ?? ""),
    updatedAt: String(row.updated_at ?? ""),
  };
}

function toRow(item: Testimonial): Record<string, unknown> {
  return {
    id: item.id,
    first_name: item.firstName,
    city: item.city,
    rating: item.rating,
    body: item.body,
    photo_path: item.photoPath,
    consent: item.consent,
    published: item.published,
    created_at: item.createdAt,
    updated_at: item.updatedAt,
  };
}

async function filePath(): Promise<string> {
  return path.join(await ensureDataDir(), "testimonials.json");
}

async function readLocal(): Promise<Testimonial[]> {
  try {
    const raw = await readFile(await filePath(), "utf8");
    const parsed = JSON.parse(raw) as { testimonials?: Testimonial[] };
    return parsed.testimonials ?? [];
  } catch {
    return [];
  }
}

async function writeLocal(items: Testimonial[]): Promise<void> {
  try {
    await writeFile(await filePath(), JSON.stringify({ testimonials: items }, null, 2), "utf8");
  } catch (error) {
    console.error("[testimonials] fallback local", error);
    throw new Error(CLIENT_ERROR);
  }
}

export async function listTestimonials(): Promise<Testimonial[]> {
  if (supabaseEnabled()) {
    try {
      const { getSupabase } = await import("./supabase.ts");
      const sb = getSupabase();
      const { data, error } = await sb.from("testimonials").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []).map((row) => fromRow(row as Record<string, unknown>));
    } catch (error) {
      console.error("[testimonials] supabase list", error);
    }
  } else {
    warnIfNoSupabase("testimonials.list");
  }
  return readLocal();
}

export async function listPublishedTestimonials(): Promise<Testimonial[]> {
  const all = await listTestimonials();
  return all.filter((item) => item.published);
}

export async function saveTestimonial(item: Testimonial): Promise<Testimonial> {
  item.updatedAt = new Date().toISOString();
  if (supabaseEnabled()) {
    try {
      const { getSupabase } = await import("./supabase.ts");
      const sb = getSupabase();
      const { error } = await sb.from("testimonials").upsert(toRow(item));
      if (error) throw error;
      return item;
    } catch (error) {
      console.error("[testimonials] supabase save", error);
    }
  } else {
    warnIfNoSupabase("testimonials.save");
  }
  const items = await readLocal();
  const i = items.findIndex((row) => row.id === item.id);
  if (i >= 0) items[i] = item;
  else items.unshift(item);
  await writeLocal(items);
  return item;
}

export async function deleteTestimonial(id: string): Promise<void> {
  if (!id) return;
  if (supabaseEnabled()) {
    try {
      const { getSupabase } = await import("./supabase.ts");
      const sb = getSupabase();
      const { error } = await sb.from("testimonials").delete().eq("id", id);
      if (error) throw error;
      return;
    } catch (error) {
      console.error("[testimonials] supabase delete", error);
    }
  }
  const items = (await readLocal()).filter((row) => row.id !== id);
  await writeLocal(items);
}
