import type { Metadata } from "next";
import Link from "next/link";
import { HomeMark } from "@/components/home-mark";

export const metadata: Metadata = {
  title: "Page introuvable",
};

export default function NotFound() {
  return (
    <main className="mx-auto w-full max-w-5xl px-6 pt-6 pb-24">
      <HomeMark />
      <h1 className="mt-10 font-serif text-5xl tracking-tight">Page introuvable</h1>
      <p className="mt-4 text-muted-foreground">Cette adresse ne mène nulle part.</p>
      <Link
        href="/"
        className="mt-8 inline-flex rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground"
      >
        Retour à l’accueil
      </Link>
    </main>
  );
}
