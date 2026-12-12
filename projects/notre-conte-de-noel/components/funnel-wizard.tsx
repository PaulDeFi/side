"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  DRAFT_STORAGE_KEY,
  EMPTY_DRAFT,
  EYES_CHIPS,
  EXTRA_TRAIT_CHIPS,
  FUNNEL_STEPS,
  HAIR_CHIPS,
  MOOD_LABELS,
  OCCASION_LABELS,
  PET_COAT_CHIPS,
  PET_KIND_CHIPS,
  RIRE_WHAT_CHIPS,
  noOtherCast,
  petBreedsFor,
  toggleChip,
  RECIPIENT_LABELS,
  visibleRecipients,
  UTM_STORAGE_KEY,
  STEPS_WITH_AUTRE,
  applyCharacterPhoto,
  chipsFor,
  funnelCharacters,
  funnelTone,
  isChildRecipient,
  moodsFor,
  needsSecondName,
  nextStep,
  occasionsFor,
  FIRST_NAME_MAX,
  photoNeedsMoreFaces,
  photoQuiState,
  prevStep,
  stepIndex,
  stepQuestion,
  validateStep,
  visibleSteps,
  type Draft,
  type FunnelStep,
  type PortraitRole,
  type RecipientId,
} from "@/lib/funnel";
import { showUpsells } from "@/lib/flags";
import { euros, EXTRAS } from "@/lib/pricing";
import { applyPortrait } from "@/lib/portraits";
import { CLIENT_ERROR, readResponseJson } from "@/lib/api-client";
import { readStoredAttribution } from "@/lib/utm";
import { FunnelIllustration } from "@/components/funnel-illustration";
import { NaturalFitImg } from "@/components/natural-fit-img";
import { IllustratedChips } from "@/components/illustrated-chips";
import { PhotoStep } from "@/components/photo-step";
import { PhotoWhoStep } from "@/components/photo-who-step";
import { fileFromDataUrl } from "@/lib/photo-prepare";
import { BRAND } from "@/lib/brand";
import { FilmPromiseBanner } from "@/components/film-promise";
import { nbspFr } from "@/lib/nbsp";

function loadDraft(): Draft {
  try {
    const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return { ...EMPTY_DRAFT, extras: { ...EMPTY_DRAFT.extras }, portraits: {} };
    const parsed = JSON.parse(raw) as Partial<Draft>;
    const photoFaces = Array.isArray(parsed.photoFaces) ? parsed.photoFaces : [];
    return {
      ...EMPTY_DRAFT,
      ...parsed,
      extras: { ...EMPTY_DRAFT.extras, ...parsed.extras },
      appearance: { ...EMPTY_DRAFT.appearance, ...parsed.appearance },
      appearanceBuyer: { ...EMPTY_DRAFT.appearanceBuyer, ...parsed.appearanceBuyer },
      portraits: { ...parsed.portraits },
      photos: { ...parsed.photos },
      photoFaces,
      photoAssign: { ...parsed.photoAssign },
      hasPhoto: Boolean(parsed.hasPhoto) || photoFaces.length > 0,
      extraKids: Number(parsed.extraKids) || 0,
      reminderOptIn: Boolean(parsed.reminderOptIn),
    };
  } catch {
    return { ...EMPTY_DRAFT, extras: { ...EMPTY_DRAFT.extras }, portraits: {} };
  }
}

function choiceValue(step: FunnelStep, draft: Draft): string {
  switch (step) {
    case "lieu":
      return draft.place;
    case "lieu-detail":
      return draft.placeDetail;
    case "histoire":
      return draft.originStory;
    case "histoire-detail":
      return draft.originDetail;
    case "rire":
      return draft.funnyMemory;
    case "rire-detail":
      return draft.funnyWho;
    case "rire-what":
      return draft.funnyDetail;
    case "present":
      return draft.present;
    case "present-detail":
      return draft.presentDetail;
    case "essentiel":
      return draft.mustInclude === "surprise" ? "Surprise" : draft.mustInclude;
    default:
      return "";
  }
}

export function FunnelWizard({
  step,
  initialRecipient,
  initialShort = false,
  initialVoucher,
}: {
  step: FunnelStep;
  initialRecipient?: RecipientId;
  initialShort?: boolean;
  initialVoucher?: string;
}) {
  const router = useRouter();
  const [draft, setDraft] = useState<Draft>(EMPTY_DRAFT);
  const [hydrated, setHydrated] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [whoSkipAsk, setWhoSkipAsk] = useState(false);
  const [busy, setBusy] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");
  const turnstileBox = useRef<HTMLDivElement>(null);
  const previewLock = useRef(false);

  useEffect(() => {
    const loaded = loadDraft();
    if (initialRecipient) loaded.recipient = initialRecipient;
    if (initialShort) loaded.short = true;
    const fromUrl = initialVoucher || new URLSearchParams(window.location.search).get("bon");
    if (fromUrl) loaded.voucherCode = fromUrl.trim().replace(/\s+/g, "").toLowerCase();
    if (initialRecipient === "petit-enfant" && !loaded.buyerFirstName) {
      loaded.buyerFirstName = "Papi et Mamie";
    }
    setDraft(loaded);
    setHydrated(true);
  }, [initialRecipient, initialShort, initialVoucher]);

  useEffect(() => {
    if (step === "prenom-destinataire" || step === "prenom-acheteur" || step === "photo") {
      void import("@/lib/faces-mediapipe").then((m) => m.warmFaceDetector());
    }
  }, [step]);

  useEffect(() => {
    if (!hydrated || !initialRecipient || step !== "destinataire") return;
    const next = nextStep("destinataire", draft);
    if (next !== "apercu") router.replace(`/questions/${next}`);
  }, [hydrated, initialRecipient, step, draft, router]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
    } catch (error) {
      console.error("[draft] localStorage", error);
    }
  }, [draft, hydrated]);

  useEffect(() => {
    setError(null);
    setWhoSkipAsk(false);
  }, [step]);

  useEffect(() => {
    setWhoSkipAsk(false);
  }, [draft.photoAssign]);

  useEffect(() => {
    const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
    if (!siteKey || step !== "email") return;
    const key: string = siteKey;
    type TurnstileApi = { render: (el: HTMLElement, opts: { sitekey: string; callback: (t: string) => void }) => void };
    const win = window as Window & { turnstile?: TurnstileApi };
    function mount() {
      if (!turnstileBox.current || !win.turnstile) return;
      win.turnstile.render(turnstileBox.current, {
        sitekey: key,
        callback: (token) => setTurnstileToken(token),
      });
    }
    if (win.turnstile) {
      mount();
      return;
    }
    const script = document.createElement("script");
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    script.async = true;
    script.onload = mount;
    document.head.appendChild(script);
  }, [step]);

  useEffect(() => {
    if (!hydrated) return;
    if (visibleSteps(draft).includes(step)) return;
    const n = nextStep(step, draft);
    if (n === "apercu") return;
    if (n === "destinataire") router.replace("/creer");
    else router.replace(`/questions/${n}`);
  }, [hydrated, step, draft, router]);

  const progress = useMemo(() => stepIndex(step, draft), [step, draft]);

  function persist(next: Draft) {
    try {
      window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(next));
    } catch (error) {
      console.error("[draft] localStorage", error);
    }
  }

  function patch(partial: Partial<Draft>) {
    setDraft((d) => {
      const next = { ...d, ...partial };
      persist(next);
      return next;
    });
    setError(null);
  }

  function goTo(next: FunnelStep | "apercu") {
    if (next === "apercu") {
      void submitPreview();
      return;
    }
    if (next === "destinataire") router.push("/creer");
    else router.push(`/questions/${next}`);
  }

  async function uploadAssigned(current: Draft): Promise<Draft> {
    let next = current;
    const people = funnelCharacters({
      ...current,
      recipientFirstName: current.recipientFirstName.trim() || "Le héros",
    });
    for (const person of people) {
      const faceId = current.photoAssign?.[person.role];
      const face = (current.photoFaces || []).find((item) => item.id === faceId);
      if (!face) continue;
      const file = await fileFromDataUrl(face.src, `${person.role}.jpg`);
      const body = new FormData();
      body.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body });
      const json = await readResponseJson<{ path?: string; error?: string }>(res);
      if (!res.ok || !json.path) throw new Error(json.error || "Envoi de la photo impossible. Réessayez.");
      next = { ...next, ...applyCharacterPhoto(next, person.role, json.path) };
    }
    return next;
  }

  function goNext(override?: Draft) {
    const current = override ?? draft;
    persist(current);
    if (previewLock.current) return;
    if ((step === "photo" || step === "photo-qui") && busy) {
      setError("Envoi de la photo en cours. Patientez une seconde.");
      return;
    }
    if (step === "email" && busy) return;
    const message = validateStep(step, current);
    if (message) {
      setError(message);
      return;
    }
    if (step === "photo-qui") {
      if (photoQuiState(current) === "empty") {
        if (!whoSkipAsk) {
          setWhoSkipAsk(true);
          return;
        }
        const nextDraft = {
          ...current,
          hasPhoto: false,
          photos: {},
          photoPath: "",
          photoFaces: [],
          photoAssign: {},
        };
        persist(nextDraft);
        setDraft(nextDraft);
        setWhoSkipAsk(false);
        goTo(nextStep("photo-qui", nextDraft));
        return;
      }
      void (async () => {
        setBusy(true);
        setError(null);
        try {
          const uploaded = await uploadAssigned(current);
          persist(uploaded);
          setDraft(uploaded);
          goTo(nextStep(step, uploaded));
        } catch (e) {
          const raw = e instanceof Error ? e.message : "";
          setError(
            !raw || /failed to fetch|networkerror|load failed/i.test(raw)
              ? "Envoi de la photo impossible. Réessayez."
              : raw,
          );
        } finally {
          setBusy(false);
        }
      })();
      return;
    }
    goTo(nextStep(step, current));
  }

  function pick(partial: Partial<Draft>) {
    const nextDraft = { ...draft, ...partial };
    persist(nextDraft);
    setDraft(nextDraft);
    setError(null);
    window.setTimeout(() => goNext(nextDraft), 80);
  }

  function goBack() {
    const p = prevStep(step, draft);
    if (!p) return;
    goTo(p);
  }

  async function submitPreview() {
    if (previewLock.current) return;
    previewLock.current = true;
    setBusy(true);
    setError(null);
    try {
      const utm = readStoredAttribution(window.localStorage.getItem(UTM_STORAGE_KEY), document.cookie);
      const res = await fetch("/api/preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ draft, utm, turnstileToken }),
      });
      const json = await readResponseJson<{ id?: string; error?: string }>(res);
      if (!res.ok || !json.id) throw new Error(json.error || CLIENT_ERROR);
      router.push(`/apercu?id=${json.id}`);
    } catch (e) {
      previewLock.current = false;
      setError(e instanceof Error ? e.message : CLIENT_ERROR);
    } finally {
      setBusy(false);
    }
  }

  const titleClass = "font-serif text-[1.85rem] leading-tight sm:text-4xl";
  const occasionIds = occasionsFor(draft.recipient);
  const tone = funnelTone(draft.recipient);
  const autreOpen =
    STEPS_WITH_AUTRE.has(step) &&
    Boolean(choiceValue(step, draft)) &&
    !chipsFor(step, draft.recipient).includes(choiceValue(step, draft));

  const compactBar = (
    <nav
      aria-label="Parcours du questionnaire"
      className="sticky top-0 z-20 -mx-4 mb-2 border-b border-border bg-background/95 px-4 py-2 backdrop-blur"
      data-testid="funnel-chrome"
    >
      {step === "portraits" ? (
        <p className="mb-1 hidden font-serif text-sm sm:block" data-testid="funnel-logo">
          {BRAND.name}
        </p>
      ) : null}
      <div className="flex items-center gap-3">
        {step !== FUNNEL_STEPS[0] ? (
          <button
            type="button"
            data-testid="funnel-back"
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full text-sm font-medium"
            onClick={goBack}
          >
            Retour
          </button>
        ) : (
          <span className="inline-flex min-h-11 min-w-11" />
        )}
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold tabular-nums" data-testid="step-progress">
            Étape {progress.current} sur {progress.total}
          </p>
          <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-muted">
            <div
              className="h-2.5 rounded-full bg-primary transition-all"
              style={{ width: `${Math.min(100, (progress.current / progress.total) * 100)}%` }}
              data-testid="step-progress-bar"
            />
          </div>
        </div>
      </div>
    </nav>
  );

  const shellClass = `mx-auto flex min-h-dvh flex-col px-4 pb-8 ${step === "portraits" ? "max-w-3xl" : "max-w-lg md:max-w-[720px]"}`;

  const skipLink = (
    <a
      href="#funnel-main"
      className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-2 focus:z-50 focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
    >
      Aller au contenu
    </a>
  );

  if (!hydrated) {
    return (
      <div className={shellClass} data-testid={`step-${step}`}>
        {skipLink}
        {compactBar}
        <p className="text-sm text-muted-foreground">Chargement…</p>
      </div>
    );
  }

  return (
    <div className={shellClass} data-testid={`step-${step}`}>
      {skipLink}
      {compactBar}

      <main className="mt-4 flex-1" id="funnel-main">
        {step === "chanson" || step === "livre" ? <FunnelIllustration step={step} /> : null}
        {step === "destinataire" && (
          <fieldset>
            <div className="mb-4">
              <FilmPromiseBanner testId="film-promise-funnel" />
            </div>
            <h1 className={titleClass}>{nbspFr('À qui offrez-vous ce film ?')}</h1>
            <IllustratedChips
              tone={tone}
              context={draft.recipient}
              step="destinataire"
              options={visibleRecipients().map((id) => RECIPIENT_LABELS[id])}
              value={draft.recipient ? RECIPIENT_LABELS[draft.recipient] : ""}
              onPick={(label) => {
                const id = visibleRecipients().find((r) => RECIPIENT_LABELS[r] === label);
                if (!id) return;
                pick({
                  recipient: id,
                  buyerFirstName: id === "petit-enfant" ? draft.buyerFirstName || "Papi et Mamie" : draft.buyerFirstName,
                  occasion: "",
                });
              }}
            />
          </fieldset>
        )}

        {step === "occasion" && (
          <fieldset>
            <h1 className={titleClass}>{nbspFr('Pour quelle occasion ?')}</h1>
            <IllustratedChips
              tone={tone}
              context={draft.recipient}
              step="occasion"
              options={occasionIds.map((id) => OCCASION_LABELS[id])}
              value={draft.occasion}
              onPick={(label) => pick({ occasion: label })}
            />
          </fieldset>
        )}

        {step === "duree" && (
          <fieldset>
            <h1 className={titleClass}>{stepQuestion("duree", draft.recipient)}</h1>
            <IllustratedChips
              tone={tone}
              context={draft.recipient}
              step="duree"
              options={chipsFor("duree", draft.recipient)}
              value={draft.durationLabel}
              onPick={(label) => pick({ durationLabel: label, relationship: label, years: label })}
            />
          </fieldset>
        )}

        {step === "univers" && (
          <fieldset>
            <h1 className={titleClass}>{stepQuestion("univers", draft.recipient)}</h1>
            <IllustratedChips
              tone={tone}
              context={draft.recipient}
              step="univers"
              options={chipsFor("univers", draft.recipient)}
              value={draft.universe}
              onPick={(label) => pick({ universe: label })}
            />
          </fieldset>
        )}

        {step === "doudou" && (
          <fieldset>
            <h1 className={titleClass}>{stepQuestion("doudou", draft.recipient)}</h1>
            <IllustratedChips
              tone={tone}
              context={draft.recipient}
              step="doudou"
              options={chipsFor("doudou", draft.recipient)}
              value={draft.companion}
              onPick={(label) => pick({ companion: label })}
            />
          </fieldset>
        )}

        {step === "lieu" && (
          <fieldset>
            <h1 className={titleClass}>{stepQuestion("lieu", draft.recipient)}</h1>
            <IllustratedChips
              tone={tone}
              context={draft.recipient}
              step="lieu"
              options={chipsFor("lieu", draft.recipient)}
              value={draft.place}
              onPick={(label) => pick({ place: label })}
              autre
              onAutre={(v) => patch({ place: v })}
            />
          </fieldset>
        )}

        {step === "lieu-detail" && (
          <fieldset>
            <h1 className={titleClass}>{stepQuestion("lieu-detail", draft.recipient)}</h1>
            <IllustratedChips
              tone={tone}
              context={draft.recipient}
              step="lieu-detail"
              options={chipsFor("lieu-detail", draft.recipient, { place: draft.place })}
              value={draft.placeDetail}
              onPick={(label) => pick({ placeDetail: label })}
              autre
              onAutre={(v) => patch({ placeDetail: v })}
            />
          </fieldset>
        )}

        {step === "histoire" && (
          <fieldset>
            <h1 className={titleClass}>{stepQuestion("histoire", draft.recipient)}</h1>
            <IllustratedChips
              tone={tone}
              context={draft.recipient}
              step="histoire"
              options={chipsFor("histoire", draft.recipient)}
              value={draft.originStory}
              onPick={(label) => pick({ originStory: label })}
              autre
              onAutre={(v) => patch({ originStory: v })}
            />
          </fieldset>
        )}

        {step === "histoire-detail" && (
          <fieldset>
            <h1 className={titleClass}>{nbspFr("Qu'est-ce qui vous a frappé ?")}</h1>
            <IllustratedChips
              tone={tone}
              context={draft.recipient}
              step="histoire-detail"
              options={chipsFor("histoire-detail", draft.recipient)}
              value={draft.originDetail}
              onPick={(label) => pick({ originDetail: label })}
              autre
              onAutre={(v) => patch({ originDetail: v })}
            />
          </fieldset>
        )}

        {step === "rire" && (
          <fieldset>
            <h1 className={titleClass}>{nbspFr('De quoi riez-vous encore ?')}</h1>
            <IllustratedChips
              tone={tone}
              context={draft.recipient}
              step="rire"
              options={chipsFor("rire", draft.recipient)}
              value={draft.funnyMemory}
              onPick={(label) => pick({ funnyMemory: label })}
              autre
              onAutre={(v) => patch({ funnyMemory: v })}
            />
          </fieldset>
        )}

        {step === "rire-detail" && (
          <fieldset>
            <h1 className={titleClass}>{nbspFr("Qui était là ?")}</h1>
            <IllustratedChips
              tone={tone}
              context={draft.recipient}
              step="rire-detail"
              imageStep="rire-detail"
              options={chipsFor("rire-detail", draft.recipient)}
              value={draft.funnyWho}
              onPick={(label) => patch({ funnyWho: toggleChip(draft.funnyWho, label) })}
              multiple
            />
          </fieldset>
        )}

        {step === "rire-what" && (
          <fieldset>
            <h1 className={titleClass}>{nbspFr("Que s'est-il passé ?")}</h1>
            <IllustratedChips
              tone={tone}
              context={draft.recipient}
              step="rire-what"
              imageStep="rire-detail"
              options={RIRE_WHAT_CHIPS}
              value={draft.funnyDetail}
              onPick={(label) => patch({ funnyDetail: label })}
              autre
              onAutre={(v) => patch({ funnyDetail: v })}
            />
          </fieldset>
        )}

        {step === "present" && (
          <fieldset>
            <h1 className={titleClass}>{nbspFr("Qu'est-ce qui vous définit aujourd'hui ?")}</h1>
            <IllustratedChips
              tone={tone}
              context={draft.recipient}
              step="present"
              options={chipsFor("present", draft.recipient)}
              value={draft.present}
              onPick={(label) => pick({ present: label })}
              autre
              onAutre={(v) => patch({ present: v })}
            />
          </fieldset>
        )}

        {step === "present-detail" && (
          <fieldset>
            <h1 className={titleClass}>{nbspFr("Quel geste ou quelle habitude vous ressemble ?")}</h1>
            <IllustratedChips
              tone={tone}
              context={draft.recipient}
              step="present-detail"
              options={chipsFor("present-detail", draft.recipient)}
              value={draft.presentDetail}
              onPick={(label) => pick({ presentDetail: label })}
              autre
              onAutre={(v) => patch({ presentDetail: v })}
            />
          </fieldset>
        )}

        {step === "sentiment" && (
          <fieldset>
            <h1 className={titleClass}>{nbspFr('Que doit-on ressentir à la fin ?')}</h1>
            <IllustratedChips
              tone={tone}
              context={draft.recipient}
              step="sentiment"
              options={chipsFor("sentiment", draft.recipient)}
              value={draft.feeling}
              onPick={(label) => pick({ feeling: label })}
            />
          </fieldset>
        )}

        {step === "photo" && (
          <PhotoStep
            draft={draft}
            busy={busy}
            error={error}
            onPatch={patch}
            onBusy={setBusy}
            onError={setError}
            onContinue={() => goNext()}
            onSkip={() => {
              const nextDraft = {
                ...draft,
                hasPhoto: false,
                photoConsent: false,
                photoPath: "",
                photos: {},
                photoFaces: [],
                photoAssign: {},
              };
              setDraft(nextDraft);
              goNext(nextDraft);
            }}
          />
        )}

        {step === "photo-qui" && (
          <PhotoWhoStep
            draft={draft}
            onAssign={(role, faceId) => {
              const assign = { ...draft.photoAssign };
              for (const key of Object.keys(assign) as PortraitRole[]) {
                if (assign[key] === faceId) delete assign[key];
              }
              assign[role] = faceId;
              patch({ photoAssign: assign });
            }}
            onChangePhoto={() => router.push("/questions/photo")}
            onSkipPhoto={() => {
              const nextDraft = {
                ...draft,
                hasPhoto: false,
                photos: {},
                photoPath: "",
                photoFaces: [],
                photoAssign: {},
              };
              persist(nextDraft);
              setDraft(nextDraft);
              setWhoSkipAsk(false);
              goTo(nextStep("photo-qui", nextDraft));
            }}
          />
        )}

        {step === "prenom-destinataire" && (
          <fieldset className="space-y-4">
            <h1 className={titleClass}>
              {draft.recipient === "petit-enfant"
                ? "Le prénom du petit-enfant"
                : tone === "couple"
                  ? "Vos prénoms"
                  : "Le prénom à l'écran"}
            </h1>
            {draft.recipient === "petit-enfant" ? (
              <p className="text-sm text-muted-foreground">De la part de Papi et Mamie.</p>
            ) : null}
            {tone === "couple" ? (
              <>
                <label className="block text-sm font-medium">
                  Votre prénom
                  <input
                    data-testid="input-buyer-name"
                    className="mt-1 min-h-11 w-full rounded-2xl border border-border bg-card px-4 py-2 text-base"
                    value={draft.buyerFirstName}
                    onChange={(e) => patch({ buyerFirstName: e.target.value })}
                    autoComplete="given-name"
                    maxLength={FIRST_NAME_MAX}
                    placeholder="Votre prénom"
                  />
                  <NameCounter value={draft.buyerFirstName} />
                </label>
                <label className="block text-sm font-medium">
                  Le prénom de votre conjoint(e)
                  <input
                    data-testid="input-recipient-name"
                    className="mt-1 min-h-11 w-full rounded-2xl border border-border bg-card px-4 py-2 text-base"
                    value={draft.recipientFirstName}
                    onChange={(e) => patch({ recipientFirstName: e.target.value })}
                    autoComplete="off"
                    maxLength={FIRST_NAME_MAX}
                    placeholder="Prénom de votre conjoint(e)"
                  />
                  <NameCounter value={draft.recipientFirstName} />
                </label>
              </>
            ) : (
              <>
                <input
                  data-testid="input-recipient-name"
                  className="mt-6 min-h-11 w-full rounded-2xl border border-border bg-card px-4 py-2 text-base"
                  value={draft.recipientFirstName}
                  onChange={(e) => patch({ recipientFirstName: e.target.value })}
                  autoComplete="off"
                  maxLength={FIRST_NAME_MAX}
                  placeholder="Prénom"
                />
                <NameCounter value={draft.recipientFirstName} />
                {needsSecondName(draft.recipient) ? (
                  <label className="block text-sm">
                    Un second prénom, si besoin (optionnel)
                    <input
                      data-testid="input-recipient-name-2"
                      className="mt-1 min-h-11 w-full rounded-2xl border border-border bg-card px-4 py-2 text-base"
                      value={draft.recipientSecondName}
                      onChange={(e) => patch({ recipientSecondName: e.target.value })}
                      maxLength={FIRST_NAME_MAX}
                      placeholder="Optionnel"
                    />
                    <NameCounter value={draft.recipientSecondName} />
                  </label>
                ) : null}
              </>
            )}
          </fieldset>
        )}

        {step === "apparence-1" && (
          <AppearanceFields
            step="apparence-1"
            title="Traits de la personne à l'écran"
            value={draft.appearance}
            tone={tone}
            onChange={(appearance) => patch({ appearance })}
          />
        )}

        {step === "prenom-acheteur" && (
          <fieldset>
            <h1 className={titleClass}>Votre prénom</h1>
            <input
              data-testid="input-buyer-name"
              className="mt-6 min-h-11 w-full rounded-2xl border border-border bg-card px-4 py-2 text-base"
              value={draft.buyerFirstName}
              onChange={(e) => patch({ buyerFirstName: e.target.value })}
              autoComplete="given-name"
              maxLength={FIRST_NAME_MAX}
              placeholder="Votre prénom"
            />
            <NameCounter value={draft.buyerFirstName} />
          </fieldset>
        )}

        {step === "apparence-2" && (
          <AppearanceFields
            step="apparence-2"
            title="Vos traits, si vous êtes dans le film"
            value={draft.appearanceBuyer}
            tone={tone}
            onChange={(appearanceBuyer) => patch({ appearanceBuyer })}
          />
        )}

        {step === "autres" && (
          <fieldset className="space-y-4">
            <h1 className={titleClass}>{nbspFr("Qui d'autre doit apparaître ?")}</h1>
            <p className="text-sm text-muted-foreground">
              {showUpsells()
                ? `Un animal est gratuit. Chaque enfant ajouté : ${euros(EXTRAS.extraPerson.priceCents)} TTC.`
                : "Un animal est gratuit."}
            </p>
            <p className="text-sm font-medium">{nbspFr("Un animal ?")}</p>
            <IllustratedChips
              tone={tone}
              context={draft.recipient}
              step="autres"
              options={PET_KIND_CHIPS}
              value={draft.petKind}
              onPick={(label) =>
                patch({
                  petKind: label,
                  petName: noOtherCast(label) ? "" : draft.petName,
                  petBreed: noOtherCast(label) ? "" : draft.petBreed,
                  petCoat: noOtherCast(label) ? "" : draft.petCoat,
                })
              }
            />
            {draft.petKind && !noOtherCast(draft.petKind) ? (
              <>
                <input
                  data-testid="input-pet-name"
                  className="min-h-11 w-full rounded-2xl border border-border bg-card px-4 py-2 text-base"
                  placeholder="Son prénom (optionnel)"
                  maxLength={24}
                  value={draft.petName}
                  onChange={(e) => patch({ petName: e.target.value })}
                />
                <p className="text-sm font-medium">{draft.petKind === "Chat" ? "Races de chats" : draft.petKind === "Chien" ? "Races de chiens" : "Race"}</p>
                <IllustratedChips
                  tone={tone}
                  context={draft.recipient}
                  step="autres"
                  plain
                  options={petBreedsFor(draft.petKind)}
                  value={draft.petBreed}
                  onPick={(label) => patch({ petBreed: label })}
                />
                <p className="text-sm font-medium">Pelage</p>
                <IllustratedChips
                  tone={tone}
                  context={draft.recipient}
                  step="autres"
                  plain
                  options={PET_COAT_CHIPS}
                  value={draft.petCoat}
                  onPick={(label) => patch({ petCoat: label })}
                />
              </>
            ) : (
              <input data-testid="input-pet-kind" className="hidden" value={draft.petKind} readOnly />
            )}
            {showUpsells() ? (
              <>
                <p className="text-sm font-medium">Enfants supplémentaires</p>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    data-testid="extra-kids-minus"
                    className="min-h-12 min-w-12 rounded-full border border-border"
                    onClick={() => {
                      const n = Math.max(0, draft.extraKids - 1);
                      patch({ extraKids: n, extras: { ...draft.extras, extraPerson: n > 0 } });
                    }}
                  >
                    −
                  </button>
                  <span data-testid="extra-kids-count">{draft.extraKids}</span>
                  <button
                    type="button"
                    data-testid="extra-kids-plus"
                    className="min-h-12 min-w-12 rounded-full border border-border"
                    onClick={() => {
                      const n = draft.extraKids + 1;
                      patch({ extraKids: n, extras: { ...draft.extras, extraPerson: true } });
                    }}
                  >
                    +
                  </button>
                </div>
                <input
                  className="min-h-11 w-full rounded-2xl border border-border bg-card px-4 py-2 text-base"
                  placeholder="Prénom d'un autre personnage (optionnel)"
                  maxLength={24}
                  value={draft.extraCast}
                  onChange={(e) => patch({ extraCast: e.target.value })}
                />
              </>
            ) : null}
          </fieldset>
        )}

        {step === "ambiance" && (
          <fieldset>
            <h1 className={titleClass}>{nbspFr('Quelle ambiance ?')}</h1>
            <IllustratedChips
              tone={tone}
              context={draft.recipient}
              step="ambiance"
              options={moodsFor(draft.recipient).map((id) => MOOD_LABELS[id])}
              value={draft.mood ? MOOD_LABELS[draft.mood] : ""}
              onPick={(label) => {
                const id = moodsFor(draft.recipient).find((k) => MOOD_LABELS[k] === label);
                if (id) pick({ mood: id });
              }}
            />
          </fieldset>
        )}

        {step === "essentiel" && (
          <fieldset>
            <h1 className={titleClass}>Ce qui doit absolument apparaître</h1>
            <IllustratedChips
              tone={tone}
              context={draft.recipient}
              step="essentiel"
              options={chipsFor("essentiel", draft.recipient)}
              value={draft.mustInclude === "surprise" ? "Surprise" : draft.mustInclude}
              onPick={(label) =>
                patch({
                  mustInclude: toggleChip(
                    draft.mustInclude === "surprise" ? "Surprise" : draft.mustInclude,
                    label === "Surprise" ? "Surprise" : label,
                  ),
                })
              }
              autre
              onAutre={(v) => patch({ mustInclude: v })}
              multiple
              plus
            />
          </fieldset>
        )}

        {step === "chanson" && (
          <fieldset>
            <h1 className={titleClass}>{nbspFr('Une chanson au générique ?')}</h1>
            <p className="mt-3 text-sm text-muted-foreground">
              {EXTRAS.song.pitch} {euros(EXTRAS.song.priceCents)} TTC.
            </p>
            <div className="mt-6 grid gap-3">
              <button
                type="button"
                data-testid="upsell-song-yes"
                className="min-h-12 w-full rounded-full bg-primary px-4 text-base font-semibold text-primary-foreground"
                onClick={() => pick({ extras: { ...draft.extras, song: true } })}
              >
                Oui, avec nos prénoms — {euros(EXTRAS.song.priceCents)}
              </button>
              <button
                type="button"
                data-testid="upsell-song-no"
                className="min-h-12 text-sm underline"
                onClick={() => pick({ extras: { ...draft.extras, song: false } })}
              >
                Non merci
              </button>
            </div>
          </fieldset>
        )}

        {step === "livre" && (
          <fieldset>
            <h1 className={titleClass}>{nbspFr('Le même film en livre PDF ?')}</h1>
            <p className="mt-3 text-sm text-muted-foreground">
              {EXTRAS.book.pitch} {euros(EXTRAS.book.priceCents)} TTC. L'exemple ci-dessous n'est pas encore votre livre.
            </p>
            <div className="mt-4 overflow-hidden rounded-[24px] border border-border bg-card p-4">
              <p className="font-serif text-2xl">{draft.recipientFirstName || "Votre"} film</p>
              <p className="mt-2 text-sm text-muted-foreground">Pages illustrées après l'achat, pas avant.</p>
            </div>
            <div className="mt-6 grid gap-3">
              <button
                type="button"
                data-testid="upsell-book-yes"
                className="min-h-12 w-full rounded-full bg-primary px-4 text-base font-semibold text-primary-foreground"
                onClick={() => pick({ extras: { ...draft.extras, book: true } })}
              >
                Oui — {euros(EXTRAS.book.priceCents)}
              </button>
              <button
                type="button"
                data-testid="upsell-book-no"
                className="min-h-12 text-sm underline"
                onClick={() => pick({ extras: { ...draft.extras, book: false } })}
              >
                Non merci
              </button>
            </div>
          </fieldset>
        )}

        {step === "portraits" && (
          <PortraitsStep
            draft={draft}
            titleClass={titleClass}
            onUpdate={(portraits) => patch({ portraits })}
          />
        )}

        {step === "email" && (
          <fieldset className="space-y-4">
            <h1 className={titleClass}>Votre e-mail</h1>
            <p className="text-sm text-muted-foreground">Pour l'affiche. Pas de newsletter.</p>
            <input
              data-testid="input-email"
              type="email"
              className="min-h-12 w-full rounded-2xl border border-border bg-card px-4 py-3 text-base"
              value={draft.email}
              onChange={(e) => patch({ email: e.target.value, emailConfirm: e.target.value })}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  goNext();
                }
              }}
              autoComplete="email"
              inputMode="email"
              placeholder="vous@email.fr"
            />
            <input
              data-testid="input-email-confirm"
              type="hidden"
              value={draft.emailConfirm}
              onChange={(e) => patch({ emailConfirm: e.target.value })}
            />
            <label className="flex items-start gap-3 text-sm">
              <input
                data-testid="consent-preview-email"
                className="mt-1 h-11 w-11 shrink-0"
                type="checkbox"
                checked={draft.previewOptIn}
                onChange={(e) => patch({ previewOptIn: e.target.checked })}
              />
              <span>Envoyez-moi l'affiche à cette adresse.</span>
            </label>
            <label className="flex items-start gap-3 text-xs text-muted-foreground">
              <input
                data-testid="consent-reminders"
                className="mt-1 h-11 w-11 shrink-0"
                type="checkbox"
                checked={draft.reminderOptIn}
                onChange={(e) => patch({ reminderOptIn: e.target.checked })}
              />
              <span>Jusqu'à 4 rappels avant le 21 décembre (désinscription dans chaque mail).</span>
            </label>
            {process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ? (
              <div ref={turnstileBox} className="mt-2" data-testid="turnstile" />
            ) : null}
            {busy ? (
              <p className="mt-4 text-sm text-muted-foreground" data-testid="preview-loading">
                Nous dessinons votre affiche
                {draft.hasPhoto ? " à partir de votre photo" : " à partir de vos réponses"}. Quelques secondes, sans
                barre inventée.
              </p>
            ) : null}
          </fieldset>
        )}
      </main>

      {error && step !== "photo" ? (
        <p
          className="mt-4 text-sm text-primary"
          data-testid={step === "photo-qui" ? "photo-error" : "funnel-error"}
        >
          {error}
        </p>
      ) : null}
      {step === "photo-qui" && whoSkipAsk ? (
        <p className="mt-4 text-sm text-primary" data-testid="photo-qui-confirm">
          Continuer sans photo ? Vous décrirez les traits à la place.
        </p>
      ) : null}

      <div className={`mt-6 flex gap-3 ${step === "portraits" ? "sticky bottom-0 z-10 -mx-4 bg-background px-4 py-3" : ""}`}>
        {((autreOpen ||
          ![
            "destinataire",
            "occasion",
            "duree",
            "univers",
            "doudou",
            "lieu",
            "lieu-detail",
            "histoire",
            "histoire-detail",
            "rire",
            "present",
            "present-detail",
            "sentiment",
            "ambiance",
            "chanson",
            "livre",
            "photo",
          ].includes(step)) &&
          !(step === "photo-qui" && photoNeedsMoreFaces(draft))) ? (
          <button
            type="button"
            data-testid="funnel-next"
            className="min-h-12 flex-1 rounded-full bg-primary px-4 text-base font-semibold text-primary-foreground disabled:opacity-60"
            onClick={() => goNext()}
            disabled={busy}
          >
            {busy
              ? step === "photo" || step === "photo-qui"
                ? "Envoi de la photo…"
                : "Dessin de l'affiche… environ 20 secondes"
              : step === "email"
                ? "Voir l'affiche"
                : whoSkipAsk && step === "photo-qui"
                  ? "Continuer sans photo"
                  : "Continuer"}
          </button>
        ) : null}
      </div>
    </div>
  );
}

function NameCounter({ value }: { value: string }) {
  const n = value.length;
  if (!n) return null;
  return (
    <p className="mt-1 text-xs text-muted-foreground" data-testid="name-counter">
      {n}/{FIRST_NAME_MAX}
      {n >= FIRST_NAME_MAX ? " — 24 caractères, c'est le maximum." : ""}
    </p>
  );
}

function AppearanceFields({
  step,
  title,
  value,
  tone,
  onChange,
}: {
  step: "apparence-1" | "apparence-2";
  title: string;
  value: Draft["appearance"];
  tone: ReturnType<typeof funnelTone>;
  onChange: (v: Draft["appearance"]) => void;
}) {
  return (
    <fieldset className="space-y-3">
      <h1 className="font-serif text-[1.85rem] leading-tight">{title}</h1>
      <p className="text-sm text-muted-foreground">Un trait suffit.</p>
      <p className="text-sm font-medium">Cheveux</p>
      <IllustratedChips
        tone={tone}
        step={step}
        plain
        options={HAIR_CHIPS}
        value={value.hair}
        onPick={(hair) => onChange({ ...value, hair })}
      />
      <input data-testid="input-hair" className="hidden" value={value.hair} readOnly />
      <p className="text-sm font-medium">Yeux</p>
      <IllustratedChips
        tone={tone}
        step={step}
        plain
        options={EYES_CHIPS}
        value={value.eyes}
        onPick={(eyes) => onChange({ ...value, eyes })}
      />
      <p className="text-sm font-medium">Un détail</p>
      <IllustratedChips
        tone={tone}
        step={step}
        plain
        options={EXTRA_TRAIT_CHIPS}
        value={value.extra}
        onPick={(extra) => onChange({ ...value, extra })}
      />
    </fieldset>
  );
}

function PortraitsStep({
  draft,
  titleClass,
  onUpdate,
}: {
  draft: Draft;
  titleClass: string;
  onUpdate: (portraits: Draft["portraits"]) => void;
}) {
  const characters = funnelCharacters(draft);
  const [busyRole, setBusyRole] = useState<PortraitRole | null>(null);
  const [error, setError] = useState<string | null>(null);
  const started = useRef(false);
  const portraitsRef = useRef(draft.portraits);

  async function generate(role: PortraitRole, name: string) {
    setBusyRole(role);
    setError(null);
    try {
      const res = await fetch("/api/portraits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ draft, role, name }),
      });
      const json = await readResponseJson<{ path?: string; svg?: string; error?: string }>(res);
      if (!res.ok) throw new Error(json.error || CLIENT_ERROR);
      const src = json.path
        ? `/api/photos?path=${encodeURIComponent(json.path)}`
        : json.svg
          ? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(json.svg)}`
          : "";
      const next = applyPortrait(portraitsRef.current, role, src);
      portraitsRef.current = next;
      onUpdate(next);
    } catch (e) {
      setError(e instanceof Error ? e.message : CLIENT_ERROR);
    } finally {
      setBusyRole(null);
    }
  }

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    portraitsRef.current = draft.portraits;
    const missing = characters.filter((c) => !portraitsRef.current[c.role]);
    void (async () => {
      for (const c of missing) await generate(c.role, c.name);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- one-shot on mount
  }, []);

  const names = characters.map((c) => c.name).join(" et ");
  const done = characters.filter((c) => Boolean(draft.portraits[c.role])).length;
  const currentIndex = busyRole ? characters.findIndex((c) => c.role === busyRole) + 1 : done;

  return (
    <fieldset className="space-y-4">
      <h1 className={titleClass}>Voici {names || "vos personnages"}</h1>
      <p className="text-sm font-medium tabular-nums" data-testid="portrait-progress-label">
        {done} / {characters.length} personnages
      </p>
      <p className="text-sm text-muted-foreground">Ce n'est pas un portrait photo. Style 3D Pixar. Retoucher relance le dessin.</p>
      <div className="grid gap-4 sm:grid-cols-2">
        {characters.map((c) => {
          const src = draft.portraits[c.role];
          const active = busyRole === c.role;
          return (
            <article key={c.role} className="overflow-hidden rounded-3xl border border-border bg-card" data-testid={`portrait-${c.role}`}>
              <div
                className={`relative mx-auto flex w-full items-center justify-center bg-muted ${src ? "min-h-40" : "aspect-[3/4] max-h-[42vh]"}`}
                data-testid={`portrait-frame-${c.role}`}
              >
                {src ? (
                  <NaturalFitImg
                    src={src}
                    alt=""
                    width={src.startsWith("data:image/svg") ? 400 : 768}
                    height={src.startsWith("data:image/svg") ? 520 : 1024}
                    maxCssPx={768}
                    sizes="(min-width: 640px) 360px, 90vw"
                    className="max-h-[min(42vh,1024px)] object-contain"
                  />
                ) : (
                  <p className="flex h-full items-center justify-center px-4 text-center text-sm text-muted-foreground">
                    {active ? `Dessin de ${c.name}…` : `${c.name}, en attente`}
                  </p>
                )}
                <div className="absolute inset-x-0 bottom-0 h-2 bg-black/20">
                  <div
                    className={`h-2 bg-primary transition-all ${active ? "animate-pulse" : ""}`}
                    style={{ width: src ? "100%" : active ? "62%" : "8%" }}
                    data-testid={`portrait-bar-${c.role}`}
                  />
                </div>
              </div>
              <div className="p-4">
                <p className="font-serif text-xl">{c.name}</p>
                <button
                  type="button"
                  data-testid={`retouch-${c.role}`}
                  className="mt-2 min-h-12 rounded-full border border-border px-4 text-sm"
                  disabled={busyRole !== null}
                  onClick={() => void generate(c.role, c.name)}
                >
                  Retoucher
                </button>
              </div>
            </article>
          );
        })}
      </div>
      {error ? <p className="text-sm text-primary">{error}</p> : null}
      <p className="sr-only">
        Personnage {Math.max(currentIndex, 1)} sur {Math.max(characters.length, 1)}
      </p>
    </fieldset>
  );
}
