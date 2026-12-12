"use client";

import { useRef, useState } from "react";
import { CONSENT_COPY } from "@/lib/consent";
import {
  applyCharacterPhoto,
  funnelCharacters,
  isChildRecipient,
  type Draft,
  type PortraitRole,
} from "@/lib/funnel";
import { preparePhotoFile } from "@/lib/heic";
import { CLIENT_ERROR, readResponseJson } from "@/lib/api-client";

function previewSrc(path: string | undefined): string | null {
  if (!path) return null;
  if (path.startsWith("blob:") || path.startsWith("/")) return path;
  return `/api/photos?path=${encodeURIComponent(path)}`;
}

export function PhotoStep({
  draft,
  busy,
  error,
  onPatch,
  onBusy,
  onError,
  onSkip,
}: {
  draft: Draft;
  busy: boolean;
  error: string | null;
  onPatch: (partial: Partial<Draft>) => void;
  onBusy: (v: boolean) => void;
  onError: (message: string | null) => void;
  onSkip: () => void;
}) {
  const inputs = useRef<Partial<Record<PortraitRole, HTMLInputElement | null>>>({});
  const [localPreview, setLocalPreview] = useState<Partial<Record<PortraitRole, string>>>({});
  const characters = funnelCharacters({
    ...draft,
    recipientFirstName: draft.recipientFirstName.trim() || "Le héros",
  });

  async function onPick(role: PortraitRole, file: File | undefined) {
    if (!file) return;
    if (file.size > 8_000_000) {
      onError("Photo trop lourde (8 Mo maximum).");
      return;
    }
    onBusy(true);
    onError(null);
    const localUrl = URL.createObjectURL(file);
    setLocalPreview((prev) => ({ ...prev, [role]: localUrl }));
    try {
      const prepared = await preparePhotoFile(file);
      const body = new FormData();
      body.append("file", prepared);
      const res = await fetch("/api/upload", { method: "POST", body });
      const json = await readResponseJson<{ path?: string; error?: string }>(res);
      if (!res.ok || !json.path) throw new Error(json.error || "Envoi de la photo impossible. Réessayez.");
      onPatch(applyCharacterPhoto(draft, role, json.path));
    } catch (e) {
      setLocalPreview((prev) => {
        const next = { ...prev };
        delete next[role];
        return next;
      });
      onPatch(applyCharacterPhoto(draft, role, ""));
      onError(e instanceof Error ? e.message : CLIENT_ERROR);
    } finally {
      onBusy(false);
    }
  }

  return (
    <fieldset>
      <legend className="font-serif text-[1.85rem] leading-tight sm:text-4xl">Les photos de vos personnages</legend>
      <p className="mt-3 text-base leading-snug text-foreground" data-testid="photo-privacy">
        {CONSENT_COPY.photo}
      </p>

      <div className="mt-4 grid grid-cols-2 gap-3" data-testid="photo-example">
        <figure>
          <img
            src="/examples/example-lea-photo.jpg"
            alt="Exemple : photo de Léa"
            className="aspect-[3/4] w-full rounded-2xl object-cover object-center"
          />
          <figcaption className="mt-2 text-center text-xs text-muted-foreground">Votre photo</figcaption>
        </figure>
        <figure>
          <img
            src="/examples/example-lea-3d.jpg"
            alt="Exemple : Léa en personnage 3D"
            className="aspect-[3/4] w-full rounded-2xl object-cover object-center"
          />
          <figcaption className="mt-2 text-center text-xs text-muted-foreground">Dans le film</figcaption>
        </figure>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3" data-testid="photo-tips">
        <figure className="rounded-2xl border border-border bg-card p-2" data-testid="photo-tip-good">
          <img
            src="/examples/example-lea-photo.jpg"
            alt=""
            className="aspect-square w-full rounded-xl object-cover object-center"
          />
          <figcaption className="mt-2 text-center text-xs font-semibold text-primary">Comme ça</figcaption>
          <p className="text-center text-xs text-muted-foreground">Visage net, de face, assez près.</p>
        </figure>
        <figure className="rounded-2xl border border-border bg-card p-2" data-testid="photo-tip-bad">
          <img
            src="/stills/still-snow.jpg"
            alt=""
            className="aspect-square w-full rounded-xl object-cover object-[center_80%] opacity-70"
          />
          <figcaption className="mt-2 text-center text-xs font-semibold">Pas comme ça</figcaption>
          <p className="text-center text-xs text-muted-foreground">Trop loin, flou, ou tout le groupe.</p>
        </figure>
      </div>

      <div className="mt-8 space-y-6" data-testid="photo-slots">
        {characters.map((person) => {
          const stored = draft.photos?.[person.role];
          const src = localPreview[person.role] || previewSrc(stored);
          return (
            <article key={person.role} className="rounded-[28px] border border-border bg-muted p-3" data-testid={`photo-slot-${person.role}`}>
              <p className="px-1 text-sm font-semibold" data-testid={`photo-slot-name-${person.role}`}>
                {person.name}
              </p>
              <input
                ref={(el) => {
                  inputs.current[person.role] = el;
                }}
                data-testid={`input-photo-${person.role}`}
                className="sr-only"
                type="file"
                accept="image/*,.heic,.heif"
                onChange={(e) => void onPick(person.role, e.target.files?.[0])}
              />
              <button
                type="button"
                data-testid={`photo-drop-${person.role}`}
                className="relative mt-2 flex min-h-[220px] w-full items-center justify-center overflow-hidden rounded-2xl border border-dashed border-border bg-card"
                onClick={() => inputs.current[person.role]?.click()}
                onDragOver={(e) => {
                  e.preventDefault();
                  e.dataTransfer.dropEffect = "copy";
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  void onPick(person.role, e.dataTransfer.files[0]);
                }}
                disabled={busy}
              >
                {src ? (
                  <img
                    src={src}
                    alt={`Photo de ${person.name}`}
                    className="absolute inset-0 h-full w-full object-cover object-center"
                    data-testid={`photo-preview-${person.role}`}
                  />
                ) : (
                  <span className="px-4 text-center text-sm text-muted-foreground">
                    Déposez ou choisissez une photo de {person.name}
                  </span>
                )}
              </button>
              {src ? (
                <>
                  <p className="mt-2 text-sm" data-testid={person.role === "recipient" ? "photo-stored" : undefined}>
                    Photo enregistrée
                  </p>
                  <button
                    type="button"
                    data-testid={`photo-change-${person.role}`}
                    className="mt-2 min-h-11 w-full text-sm underline"
                    onClick={() => inputs.current[person.role]?.click()}
                  >
                    Changer la photo
                  </button>
                </>
              ) : null}
            </article>
          );
        })}
      </div>

      <input
        data-testid="input-photo"
        className="sr-only"
        type="file"
        accept="image/*,.heic,.heif"
        onChange={(e) => void onPick("recipient", e.target.files?.[0])}
      />

      {draft.hasPhoto ? (
        <label className="mt-4 flex items-start gap-3 text-sm">
          <input
            data-testid="consent-photo"
            className="mt-1 h-5 w-5"
            type="checkbox"
            checked={draft.photoConsent}
            onChange={(e) => onPatch({ photoConsent: e.target.checked })}
          />
          <span>{CONSENT_COPY.rights}</span>
        </label>
      ) : null}
      {isChildRecipient(draft.recipient) ? (
        <label className="mt-4 flex items-start gap-3 text-sm">
          <input
            data-testid="consent-child"
            className="mt-1 h-5 w-5"
            type="checkbox"
            checked={draft.childGuardianConsent}
            onChange={(e) => onPatch({ childGuardianConsent: e.target.checked })}
          />
          <span>{CONSENT_COPY.child}</span>
        </label>
      ) : null}

      {error ? (
        <p className="mt-4 text-sm text-primary" data-testid="photo-error">
          {error}
        </p>
      ) : null}

      <button type="button" data-testid="skip-photo" className="mt-4 min-h-12 text-sm underline" onClick={onSkip}>
        Continuer sans photo
      </button>
    </fieldset>
  );
}
