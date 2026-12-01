import type { Metadata } from "next";
import { HomeMark } from "@/components/home-mark";
import { VisibilityCheck } from "@/components/visibility-check";
import { normalizeDomain } from "@/lib/audit-lookup";
import { readSiteQuery } from "@/lib/visibility-check";

export const metadata: Metadata = {
  title: "Ce que les IA peuvent lire",
  description: "Un score de base, et les corrections qui rendent un site lisible par les IA.",
};

type CheckPageProps = {
  searchParams: Promise<{ site?: string | string[] }>;
};

export default async function CheckPage({ searchParams }: CheckPageProps) {
  const site = normalizeDomain(readSiteQuery((await searchParams).site)) ?? "";
  return (
    <div className="home-wash min-h-screen">
      <div className="mx-auto w-full max-w-3xl px-6 pt-6">
        <HomeMark />
      </div>
      <main className="mx-auto flex w-full max-w-3xl flex-col px-6 pb-16 pt-10 sm:pb-24">
        <h1 className="text-balance text-center font-serif text-4xl leading-tight tracking-tight sm:text-5xl">
          Est-ce que les IA peuvent lire ce site ?
        </h1>
        <p className="mx-auto mt-6 max-w-xl text-center text-lg leading-relaxed text-muted-foreground">
          Un contrôle de base. Les sites passés ici sont en JavaScript : l’IA doit voir du HTML, pas le rendu après script. Le score est un exemple.
        </p>
        <VisibilityCheck initialWebsite={site} />
      </main>
    </div>
  );
}
