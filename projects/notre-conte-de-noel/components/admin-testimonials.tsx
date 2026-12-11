"use client";

import { useState } from "react";
import { CLIENT_ERROR, readResponseJson } from "@/lib/api-client";
import type { Testimonial } from "@/lib/testimonials";

export function AdminTestimonials({ initial }: { initial: Testimonial[] }) {
  const [rows, setRows] = useState(initial);
  const [log, setLog] = useState("");
  const [busy, setBusy] = useState(false);

  async function create(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    const form = event.currentTarget;
    const res = await fetch("/api/admin/testimonials", { method: "POST", body: new FormData(form) });
    const json = await readResponseJson<{ error?: string; testimonial?: Testimonial }>(res);
    setLog(json.error || (json.testimonial ? "Avis enregistré." : CLIENT_ERROR));
    setBusy(false);
    if (json.testimonial) {
      setRows((prev) => [json.testimonial as Testimonial, ...prev]);
      form.reset();
    }
  }

  async function patch(id: string, body: Record<string, unknown>) {
    setBusy(true);
    const res = await fetch("/api/admin/testimonials", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...body }),
    });
    const json = await readResponseJson<{ error?: string; testimonial?: Testimonial }>(res);
    setLog(json.error || "Mis à jour.");
    setBusy(false);
    if (json.testimonial) {
      setRows((prev) => prev.map((row) => (row.id === id ? (json.testimonial as Testimonial) : row)));
    }
  }

  async function remove(id: string) {
    setBusy(true);
    const res = await fetch("/api/admin/testimonials", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    const json = await readResponseJson<{ error?: string; ok?: boolean }>(res);
    setLog(json.error || "Supprimé.");
    setBusy(false);
    if (json.ok) setRows((prev) => prev.filter((row) => row.id !== id));
  }

  return (
    <section className="mt-12 rounded-[32px] border border-border p-5" data-testid="admin-testimonials">
      <h2 className="text-2xl font-extrabold">Avis de testeurs</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Un avis ne sort sur la home que s'il est publié. La photo ne s'affiche que si le testeur a coché le
        consentement. Note et étoiles : à partir de 3 avis publiés.
      </p>
      {log ? <p className="mt-3 text-sm">{log}</p> : null}

      <form className="mt-6 grid gap-3" onSubmit={create} data-testid="testimonial-form">
        <label className="text-sm">
          Prénom
          <input name="firstName" required className="mt-1 min-h-11 w-full rounded-full border border-border px-4" />
        </label>
        <label className="text-sm">
          Ville (optionnel)
          <input name="city" className="mt-1 min-h-11 w-full rounded-full border border-border px-4" />
        </label>
        <label className="text-sm">
          Note
          <select name="rating" defaultValue="5" className="mt-1 min-h-11 w-full rounded-full border border-border px-4">
            {[1, 2, 3, 4, 5].map((n) => (
              <option key={n} value={n}>
                {n} / 5
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm">
          Texte
          <textarea name="body" required rows={4} className="mt-1 w-full rounded-[24px] border border-border px-4 py-3" />
        </label>
        <label className="text-sm">
          Photo (optionnel)
          <input name="photo" type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="mt-1 block w-full text-sm" />
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input name="consent" type="checkbox" />
          Le testeur accepte que nous montrions sa photo
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input name="published" type="checkbox" />
          Publier sur la home
        </label>
        <button
          type="submit"
          disabled={busy}
          className="min-h-11 rounded-full bg-primary px-5 text-sm font-extrabold text-primary-foreground"
        >
          Enregistrer l'avis
        </button>
      </form>

      <ul className="mt-8 space-y-3">
        {rows.map((row) => (
          <li key={row.id} className="rounded-[24px] border border-border p-4" data-testid={`testimonial-row-${row.id}`}>
            <p className="font-semibold">
              {row.firstName}
              {row.city ? ` · ${row.city}` : ""} · {row.rating}/5
            </p>
            <p className="mt-1 text-sm">{row.body}</p>
            <p className="mt-2 text-xs text-muted-foreground">
              {row.published ? "Publié" : "Brouillon"} · {row.consent ? "photo autorisée" : "pas de photo publique"}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                className="min-h-11 rounded-full border border-border px-4 text-sm"
                disabled={busy}
                onClick={() => patch(row.id, { published: !row.published })}
              >
                {row.published ? "Dépublier" : "Publier"}
              </button>
              <button
                type="button"
                className="min-h-11 rounded-full border border-border px-4 text-sm"
                disabled={busy}
                onClick={() => remove(row.id)}
              >
                Supprimer
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
