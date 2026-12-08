import type { Metadata } from "next";
import { AuditRequestForm } from "@/components/audit-request-form";
import { normalizeDomain } from "@/lib/audit-lookup";
import { readSiteQuery } from "@/lib/visibility-check";

export const metadata: Metadata = {
  title: "Recevoir l’audit",
  description:
    "L’audit gratuit : ce que ChatGPT, Claude et Google répondent sur une entreprise, envoyé par e-mail.",
};

const engines = [
  { name: "ChatGPT", className: "bg-[#fff1e8] text-[#9a3412]" },
  { name: "Claude", className: "bg-[#f6eef8] text-[#6b3f78]" },
  { name: "Google", className: "bg-[#eef6ff] text-[#1e4b7a]" },
];

type CheckPageProps = {
  searchParams: Promise<{ site?: string | string[] }>;
};

export default async function CheckPage({ searchParams }: CheckPageProps) {
  const site = normalizeDomain(readSiteQuery((await searchParams).site)) ?? "";
  return (
    <div className="home-wash min-h-screen">
      <main className="mx-auto flex w-full max-w-3xl flex-col px-6 pb-16 pt-10 sm:pb-24">
        <h1 className="text-balance text-center font-serif text-4xl leading-tight tracking-tight sm:text-5xl">
          Ce que les IA répondent sur votre entreprise
        </h1>
        <p className="mx-auto mt-6 max-w-xl text-center text-lg leading-relaxed text-muted-foreground">
          L’audit est gratuit. Paul pose les questions sur ChatGPT, Claude et Google, et contrôle
          si le site se laisse lire. Laissez votre e-mail : les deux partent ensemble.
        </p>
        <ul className="mt-8 flex flex-wrap items-center justify-center gap-2">
          {engines.map((engine) => (
            <li
              key={engine.name}
              className={`rounded-full px-3 py-1 text-sm ${engine.className}`}
            >
              {engine.name}
            </li>
          ))}
        </ul>
        <AuditRequestForm initialWebsite={site} />
      </main>
    </div>
  );
}
