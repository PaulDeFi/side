"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { lookupAudit, type AuditLookup, type AuditSite } from "@/lib/audit-lookup";

type LookupNotice = Extract<AuditLookup, { readonly message: string }>;

type LookupFormProps = {
  readonly sites: readonly AuditSite[];
};

export function LookupForm({ sites }: LookupFormProps) {
  const router = useRouter();
  const websiteId = useId();
  const messageId = useId();
  const submitting = useRef(false);
  const [website, setWebsite] = useState("");
  const [notice, setNotice] = useState<LookupNotice | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    submitting.current = false;
    setPending(false);
  }, []);

  function onWebsiteChange(value: string) {
    setWebsite(value);
    setNotice(null);
    submitting.current = false;
    setPending(false);
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;

    const result = lookupAudit(website, sites);
    if (result.status === "found") {
      submitting.current = true;
      setNotice(null);
      setPending(true);
      router.push(result.href);
      return;
    }

    setNotice(result);
  }

  return (
    <form className="mx-auto mt-10 w-full max-w-xl text-left" noValidate onSubmit={onSubmit}>
      <label className="mb-2 block text-sm font-medium" htmlFor={websiteId}>
        Site web
      </label>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <input
            aria-describedby={notice ? messageId : undefined}
            aria-invalid={notice?.status === "invalid" ? true : undefined}
            autoCapitalize="none"
            autoComplete="url"
            autoCorrect="off"
            className="w-full rounded-full border border-border bg-card px-5 py-2.5 text-base placeholder:text-muted-foreground"
            id={websiteId}
            inputMode="url"
            name="website"
            onChange={(event) => onWebsiteChange(event.target.value)}
            placeholder="exemple.fr"
            spellCheck={false}
            type="text"
            value={website}
          />
          {notice ? (
            <p className="px-5 text-sm leading-6" id={messageId} role="alert">
              {notice.message}
            </p>
          ) : null}
        </div>
        <button
          aria-busy={pending}
          className="shrink-0 rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground disabled:opacity-60"
          disabled={pending}
          type="submit"
        >
          Voir l’audit
        </button>
      </div>
    </form>
  );
}
