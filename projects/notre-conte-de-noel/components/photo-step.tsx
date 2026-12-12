"use client";

import { useRef, useState } from "react";
import { CONSENT_COPY } from "@/lib/consent";
import { NaturalFitImg } from "@/components/natural-fit-img";
import { FACE_CROP_EDGE, facesFromFile, facesQualityWarning } from "@/lib/faces";
import {
  applyCharacterPhoto,
  funnelCharacters,
  isChildRecipient,
  isCoupleLike,
  photoConsentError,
  type Draft,
  type PhotoFace,
  type PortraitRole,
} from "@/lib/funnel";
import { isHeicFile } from "@/lib/heic";
import { preparePhotoFile } from "@/lib/photo-prepare";
import { CLIENT_ERROR } from "@/lib/api-client";

const PILLS = [
  { title: "Verrouillée", text: "Cette photo n'est pas publiée." },
  { title: "Pour le dessin", text: "Elle sert uniquement à créer les personnages." },
  { title: "Puis effacée", text: "Au plus tard 30 jours après le film, ou plus tôt sur demande." },
];

function previewSrc(path: string | undefined): string | null {
  if (!path) return null;
  if (path.startsWith("blob:") || path.startsWith("data:") || path.startsWith("/")) return path;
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
  onContinue,
}: {
  draft: Draft;
  busy: boolean;
  error: string | null;
  onPatch: (partial: Partial<Draft>) => void;
  onBusy: (v: boolean) => void;
  onError: (message: string | null) => void;
  onSkip: () => void;
  onContinue: () => void;
}) {
  const input = useRef<HTMLInputElement | null>(null);
  const [phase, setPhase] = useState<"idle" | "heic" | "faces">("idle");
  const characters = funnelCharacters({
    ...draft,
    recipientFirstName: draft.recipientFirstName.trim() || "Le héros",
  });
  const faces = draft.photoFaces || [];
  const qualityAlert = facesQualityWarning(faces);

  async function onPick(list: FileList | File[] | null) {
    const files = list ? Array.from(list) : [];
    if (!files.length) return;
    const consent = photoConsentError(draft);
    if (consent) {
      onError(consent);
      return;
    }
    onBusy(true);
    onError(null);
    const nextFaces: PhotoFace[] = [...faces];
    try {
      for (const file of files) {
        setPhase(isHeicFile(file) ? "heic" : "faces");
        const prepared = await preparePhotoFile(file);
        setPhase("faces");
        const { faces: found } = await facesFromFile(prepared);
        nextFaces.push(...found);
      }
      onPatch({ photoFaces: nextFaces, hasPhoto: nextFaces.length > 0 });
    } catch (e) {
      onError(e instanceof Error ? e.message : CLIENT_ERROR);
    } finally {
      setPhase("idle");
      onBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  function removeFace(id: string) {
    const nextFaces = faces.filter((face) => face.id !== id);
    const assign = { ...draft.photoAssign };
    for (const role of Object.keys(assign) as PortraitRole[]) {
      if (assign[role] === id) delete assign[role];
    }
    const cleared = nextFaces.length
      ? { photoFaces: nextFaces, photoAssign: assign, hasPhoto: true }
      : applyCharacterPhoto({ ...draft, photos: {}, photoPath: "" }, "recipient", "");
    onPatch({ ...cleared, photoFaces: nextFaces, photoAssign: assign });
  }

  const stored = characters.map((person) => ({
    ...person,
    src: previewSrc(draft.photos?.[person.role]),
  }));

  return (
    <fieldset>
      <h1 className="font-serif text-[1.85rem] leading-tight sm:text-4xl">
        {isCoupleLike(draft.recipient) ? "Une photo de vous deux" : "Une photo, si vous voulez"}
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {isCoupleLike(draft.recipient)
          ? "Une seule photo de couple, visages nets. Si un visage manque, vous pourrez en ajouter une deuxième."
          : "Une photo nette du visage. Si un visage manque, vous pourrez en ajouter une deuxième."}
      </p>

      <ul className="mt-4 grid gap-2 sm:grid-cols-3" data-testid="photo-privacy-pills">
        {PILLS.map((pill) => (
          <li key={pill.title} className="rounded-2xl border border-border bg-card px-3 py-3 text-sm">
            <p className="font-semibold">
              <span aria-hidden className="mr-1">
                🔒
              </span>
              {pill.title}
            </p>
            <p className="mt-1 text-muted-foreground">{pill.text}</p>
          </li>
        ))}
      </ul>
      <p className="sr-only" data-testid="photo-privacy">
        {CONSENT_COPY.photo}
      </p>

      <div className="mt-4 grid grid-cols-2 gap-3" data-testid="photo-example">
        <figure>
          <img
            src="/examples/example-lea-photo.jpg"
            alt="Exemple : photo de couple"
            className="aspect-[3/4] w-full rounded-2xl object-cover object-center"
          />
          <figcaption className="mt-2 text-center text-xs text-muted-foreground">Votre photo à deux</figcaption>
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
          <img src="/examples/example-lea-photo.jpg" alt="" className="aspect-square w-full rounded-xl object-cover object-center" />
          <figcaption className="mt-2 text-center text-xs font-semibold text-primary">Comme ça</figcaption>
          <p className="text-center text-xs text-muted-foreground">Vous deux, visages nets, de face.</p>
        </figure>
        <figure className="rounded-2xl border border-border bg-card p-2" data-testid="photo-tip-bad">
          <img src="/stills/still-snow.jpg" alt="" className="aspect-square w-full rounded-xl object-cover object-[center_80%] opacity-70" />
          <figcaption className="mt-2 text-center text-xs font-semibold">Pas comme ça</figcaption>
          <p className="text-center text-xs text-muted-foreground">Trop loin, flou, un seul visage.</p>
        </figure>
      </div>

      <label className="mt-6 flex items-start gap-3 text-sm">
        <input
          data-testid="consent-photo"
          className="mt-1 h-11 w-11 shrink-0"
          type="checkbox"
          checked={draft.photoConsent}
          onChange={(e) => onPatch({ photoConsent: e.target.checked })}
        />
        <span>{CONSENT_COPY.rights}</span>
      </label>
      {isChildRecipient(draft.recipient) ? (
        <label className="mt-4 flex items-start gap-3 text-sm">
          <input
            data-testid="consent-child"
            className="mt-1 h-11 w-11 shrink-0"
            type="checkbox"
            checked={draft.childGuardianConsent}
            onChange={(e) => onPatch({ childGuardianConsent: e.target.checked })}
          />
          <span>{CONSENT_COPY.child}</span>
        </label>
      ) : null}

      {isCoupleLike(draft.recipient) ? (
        <aside
          className="mt-6 rounded-[24px] border-2 border-primary bg-muted px-4 py-3"
          data-testid="photo-quality-hint"
        >
          <p className="text-sm font-semibold leading-snug">
            Pour des personnages qui vous ressemblent vraiment : une photo nette, en pleine lumière, vos deux visages
            de face et bien visibles.
          </p>
          <p className="mt-2 text-xs leading-snug text-muted-foreground">
            Nette et bien éclairée · visages de face · sans lunettes de soleil ni bonnet si possible · pas trop loin ·
            pas de filtre.
          </p>
        </aside>
      ) : null}

      <label htmlFor="input-photo" className="sr-only">
        Choisir une photo des visages
      </label>
      <input
        ref={input}
        id="input-photo"
        data-testid="input-photo"
        className="sr-only"
        type="file"
        accept="image/*,.heic,.heif"
        multiple={faces.length > 0}
        onChange={(e) => void onPick(e.target.files)}
      />

      <button
        type="button"
        data-testid="choose-photo"
        className={
          faces.length
            ? "mt-6 min-h-12 w-full rounded-full border border-border px-4 text-base"
            : "mt-6 min-h-12 w-full rounded-full bg-primary px-4 text-base font-semibold text-primary-foreground disabled:opacity-60"
        }
        disabled={busy}
        onClick={() => {
          const consent = photoConsentError(draft);
          if (consent) {
            onError(consent);
            return;
          }
          input.current?.click();
        }}
      >
        {busy
          ? phase === "heic"
            ? "Conversion…"
            : "Lecture de la photo…"
          : faces.length
            ? faces.length < 2
              ? "Ajouter une photo (si un visage manque)"
              : "Ajouter une photo"
            : "Choisir la photo"}
      </button>
      {busy && phase === "heic" ? (
        <p className="mt-3 flex items-center gap-2 text-sm text-primary" data-testid="photo-heic-progress">
          <span
            className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent"
            aria-hidden
          />
          Conversion de la photo iPhone… (quelques secondes)
        </p>
      ) : null}

      {qualityAlert ? (
        <p
          className="mt-6 rounded-[24px] border border-primary bg-muted px-4 py-3 text-sm text-primary"
          data-testid="photo-quality-alert"
          role="alert"
          aria-live="polite"
        >
          {qualityAlert}
        </p>
      ) : null}

      <div className="mt-6 space-y-4" data-testid="photo-slots">
        {faces.map((face, index) => (
          <article key={face.id} className="rounded-[28px] border border-border bg-muted p-3" data-testid={`photo-face-${index}`}>
            <NaturalFitImg
              src={face.src}
              alt=""
              width={FACE_CROP_EDGE}
              height={FACE_CROP_EDGE}
              maxCssPx={192}
              sizes="(min-width: 640px) 192px, 160px"
              round
              className="mx-auto rounded-full object-cover object-center"
              testId={index === 0 ? "photo-preview-recipient" : undefined}
            />
            <p className="mt-2 text-sm" data-testid={index === 0 ? "photo-stored" : undefined}>
              Photo enregistrée sur cet appareil
            </p>
            <div className="mt-2 flex gap-3">
              <button
                type="button"
                data-testid={`photo-change-${index}`}
                className="min-h-11 flex-1 rounded-full border border-border text-sm"
                onClick={() => input.current?.click()}
              >
                Changer
              </button>
              <button
                type="button"
                data-testid={`photo-remove-${index}`}
                className="min-h-11 flex-1 text-sm underline"
                onClick={() => removeFace(face.id)}
              >
                Retirer
              </button>
            </div>
          </article>
        ))}
        {stored
          .filter((person) => person.src && !faces.length)
          .map((person) => (
            <article key={person.role} className="rounded-[28px] border border-border bg-muted p-3" data-testid={`photo-slot-${person.role}`}>
              <p className="px-1 text-sm font-semibold" data-testid={`photo-slot-name-${person.role}`}>
                {person.name}
              </p>
              <img src={person.src || ""} alt={`Photo de ${person.name}`} className="mt-2 aspect-[3/4] w-full rounded-2xl object-cover" data-testid={`photo-preview-${person.role}`} />
              <p className="mt-2 text-sm" data-testid={person.role === "recipient" ? "photo-stored" : undefined}>
                Photo enregistrée
              </p>
            </article>
          ))}
        {!faces.length
          ? characters.map((person) => (
              <p key={person.role} className="px-1 text-sm text-muted-foreground" data-testid={`photo-slot-name-${person.role}`}>
                {person.name}
              </p>
            ))
          : null}
      </div>

      {error ? (
        <p className="mt-4 text-sm text-primary" data-testid="photo-error" role="alert" aria-live="assertive">
          {error}
        </p>
      ) : null}

      {faces.length || draft.hasPhoto ? (
        <button
          type="button"
          data-testid="photo-continue"
          className="mt-6 min-h-12 w-full rounded-full bg-primary px-4 text-base font-semibold text-primary-foreground"
          onClick={onContinue}
        >
          Continuer
        </button>
      ) : null}

      <button type="button" data-testid="skip-photo" className="mt-4 min-h-12 w-full text-sm underline" onClick={onSkip}>
        Continuer sans photo
      </button>
    </fieldset>
  );
}
