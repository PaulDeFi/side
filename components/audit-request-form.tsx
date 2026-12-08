"use client";

import { useId, useState, type FormEvent } from "react";

type RequestState =
  | { readonly status: "idle" }
  | { readonly status: "loading" }
  | { readonly status: "error"; readonly message: string }
  | { readonly status: "ready"; readonly email: string };

type AuditRequestFormProps = {
  readonly initialWebsite?: string;
};

export function AuditRequestForm({ initialWebsite = "" }: AuditRequestFormProps) {
  const websiteId = useId();
  const emailId = useId();
  const messageId = useId();
  const [website, setWebsite] = useState(initialWebsite);
  const [email, setEmail] = useState("");
  const [state, setState] = useState<RequestState>({ status: "idle" });

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state.status === "loading") return;
    setState({ status: "loading" });
    try {
      const response = await fetch("/api/audit-request", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ website, email }),
      });
      const body: unknown = await response.json();
      if (!response.ok) {
        setState({ status: "error", message: readError(body) });
        return;
      }
      const sent = readSentEmail(body);
      if (!sent) {
        setState({ status: "error", message: "Réessayez dans un moment." });
        return;
      }
      setState({ status: "ready", email: sent });
    } catch {
      setState({ status: "error", message: "Réessayez dans un moment." });
    }
  }

  if (state.status === "ready") {
    return (
      <p
        className="mx-auto mt-10 max-w-xl rounded-3xl border border-border bg-card px-5 py-6 text-center leading-relaxed"
        role="status"
      >
        C’est reçu. L’audit part à {state.email}. Il dit si le nom sort sur ChatGPT, Claude et
        Google, qui est cité à la place, et si le site se laisse lire.
      </p>
    );
  }

  const message = state.status === "error" ? state.message : null;

  return (
    <form className="mx-auto mt-10 w-full max-w-xl text-left" noValidate onSubmit={onSubmit}>
      <div className="flex flex-col gap-4">
        <div>
          <label className="mb-2 block text-sm font-medium" htmlFor={websiteId}>
            Site
          </label>
          <input
            autoCapitalize="none"
            autoComplete="url"
            autoCorrect="off"
            className="w-full rounded-full border border-border bg-card px-5 py-2.5 text-base placeholder:text-muted-foreground"
            id={websiteId}
            inputMode="url"
            maxLength={2048}
            name="website"
            onChange={(event) => {
              setWebsite(event.target.value);
              if (state.status === "error") setState({ status: "idle" });
            }}
            placeholder="exemple.fr"
            spellCheck={false}
            type="text"
            value={website}
          />
        </div>
        <div>
          <label className="mb-2 block text-sm font-medium" htmlFor={emailId}>
            E-mail
          </label>
          <input
            aria-describedby={message ? messageId : undefined}
            aria-invalid={message ? true : undefined}
            autoCapitalize="none"
            autoComplete="email"
            autoCorrect="off"
            className="w-full rounded-full border border-border bg-card px-5 py-2.5 text-base placeholder:text-muted-foreground"
            id={emailId}
            inputMode="email"
            maxLength={254}
            name="email"
            onChange={(event) => {
              setEmail(event.target.value);
              if (state.status === "error") setState({ status: "idle" });
            }}
            placeholder="vous@exemple.fr"
            spellCheck={false}
            type="email"
            value={email}
          />
          {message ? (
            <p className="mt-2 px-5 text-sm leading-6" id={messageId} role="alert">
              {message}
            </p>
          ) : null}
        </div>
        <button
          aria-busy={state.status === "loading"}
          className="rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground disabled:opacity-60"
          disabled={state.status === "loading"}
          type="submit"
        >
          {state.status === "loading" ? "Envoi…" : "Recevoir l’audit"}
        </button>
      </div>
    </form>
  );
}

function readError(body: unknown): string {
  if (typeof body === "object" && body !== null && "error" in body && typeof body.error === "string") {
    return body.error;
  }
  return "Réessayez dans un moment.";
}

function readSentEmail(body: unknown): string | null {
  if (typeof body !== "object" || body === null || !("email" in body)) return null;
  return typeof body.email === "string" ? body.email : null;
}
