"use client";

import { useId, useState, type FormEvent } from "react";
import { normalizeDomain } from "@/lib/audit-lookup";
import {
  CHECK_DELAY_MS,
  readVisibilityResponse,
  type VisibilityReport,
} from "@/lib/visibility-check";

type CheckState =
  | { readonly status: "idle" }
  | { readonly status: "loading" }
  | { readonly status: "error"; readonly message: string }
  | { readonly status: "ready"; readonly report: VisibilityReport };

type VisibilityCheckProps = {
  readonly initialWebsite?: string;
};

export function VisibilityCheck({ initialWebsite = "" }: VisibilityCheckProps) {
  const websiteId = useId();
  const messageId = useId();
  const [website, setWebsite] = useState(initialWebsite);
  const [state, setState] = useState<CheckState>({ status: "idle" });

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await run(website, setState, state.status);
  }

  const message = state.status === "error" ? state.message : null;

  return (
    <div className="mx-auto mt-10 w-full max-w-xl text-left">
      <form noValidate onSubmit={onSubmit}>
        <label className="mb-2 block text-sm font-medium" htmlFor={websiteId}>
          Site à vérifier
        </label>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <input
              aria-describedby={message ? messageId : undefined}
              aria-invalid={message ? true : undefined}
              autoCapitalize="none"
              autoComplete="url"
              autoCorrect="off"
              className="w-full rounded-full border border-border bg-card px-5 py-2.5 text-base placeholder:text-muted-foreground"
              id={websiteId}
              inputMode="url"
              name="website"
              onChange={(event) => {
                setWebsite(event.target.value);
                if (state.status === "error") setState({ status: "idle" });
              }}
              maxLength={2048}
              placeholder="exemple.fr"
              spellCheck={false}
              type="text"
              value={website}
            />
            {message ? (
              <p className="px-5 text-sm leading-6" id={messageId} role="alert">
                {message}
              </p>
            ) : null}
          </div>
          <button
            aria-busy={state.status === "loading"}
            className="shrink-0 rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground disabled:opacity-60"
            disabled={state.status === "loading"}
            type="submit"
          >
            {state.status === "loading" ? "Vérification…" : "Vérifier"}
          </button>
        </div>
      </form>
      {state.status === "loading" ? <CheckPending /> : null}
      {state.status === "ready" ? <Report report={state.report} /> : null}
    </div>
  );
}

type AuditSiteCheckProps = {
  readonly website: string;
  readonly href: string;
};

export function AuditSiteCheck({ website, href }: AuditSiteCheckProps) {
  const [state, setState] = useState<CheckState>({ status: "idle" });
  const message = state.status === "error" ? state.message : null;

  return (
    <div className="mt-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <button
          aria-busy={state.status === "loading"}
          className="shrink-0 rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground disabled:opacity-60"
          disabled={state.status === "loading"}
          onClick={() => {
            void run(website, setState, state.status);
          }}
          type="button"
        >
          {state.status === "loading" ? "Vérification…" : "Auditer ce site"}
        </button>
        <a className="text-sm underline underline-offset-4" href={href}>
          Ouvrir le checker
        </a>
      </div>
      {message ? (
        <p className="mt-3 text-sm leading-6" role="alert">
          {message}
        </p>
      ) : null}
      {state.status === "loading" ? <CheckPending /> : null}
      {state.status === "ready" ? <Report report={state.report} /> : null}
    </div>
  );
}

async function run(
  website: string,
  setState: (state: CheckState) => void,
  status: CheckState["status"],
) {
  if (status === "loading") return;
  setState({ status: "loading" });
  const started = Date.now();
  try {
    const response = await fetch("/api/visibility-check", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ website }),
    });
    const body: unknown = await response.json();
    const result = readVisibilityResponse(response.status, body);
    if (!result.ok || normalizeDomain(result.report.host) !== result.report.host) {
      setState({ status: "error", message: result.ok ? "Le check n’a pas abouti." : result.message });
      return;
    }
    const remaining = CHECK_DELAY_MS - (Date.now() - started);
    if (remaining > 0) {
      await new Promise((resolve) => {
        setTimeout(resolve, remaining);
      });
    }
    setState({ status: "ready", report: result.report });
  } catch {
    setState({ status: "error", message: "Le check n’a pas abouti." });
  }
}

function CheckPending() {
  return (
    <p
      className="mt-6 flex items-center gap-3 rounded-3xl border border-border bg-card px-5 py-4 text-sm"
      role="status"
    >
      <span
        aria-hidden
        className="size-4 shrink-0 animate-spin rounded-full border-2 border-primary border-t-transparent"
      />
      Analyse complète du site…
    </p>
  );
}

function Report({ report }: { readonly report: VisibilityReport }) {
  return (
    <section className="mt-8 rounded-3xl border border-border bg-card p-6" aria-live="polite">
      <p className="text-sm text-muted-foreground">{report.host}</p>
      <p className="mt-2 font-serif text-5xl tracking-tight">
        {report.grade}
        <span className="ml-3 text-2xl text-muted-foreground">{report.score}/100</span>
      </p>
      <p className="mt-4 leading-relaxed">{report.summary}</p>
      <h2 className="mt-6 font-serif text-xl">À corriger</h2>
      <ol className="mt-3 flex flex-col gap-4">
        {report.fixes.map((fix) => (
          <li key={fix.title}>
            <p className="font-medium">{fix.title}</p>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">{fix.detail}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
