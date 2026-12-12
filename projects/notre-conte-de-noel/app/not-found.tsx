import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Page introuvable" };

export default function NotFound() {
  return (
    <main className="mx-auto max-w-lg px-4 py-24" lang="fr">
      <h1 className="font-serif text-4xl">Page introuvable</h1>
      <p className="mt-4 text-muted-foreground">Cette adresse ne mène nulle part.</p>
      <Link href="/" className="mt-8 inline-flex min-h-[44px] items-center rounded-full bg-primary px-5 font-semibold text-primary-foreground">
        Retour à l'accueil
      </Link>
    </main>
  );
}
