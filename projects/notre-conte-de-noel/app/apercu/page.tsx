import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CtaButton } from "@/components/cta-button";
import { getOrder } from "@/lib/orders";
import { dataUrl } from "@/lib/preview";
import { euros } from "@/lib/pricing";

export const metadata: Metadata = {
  title: "Votre affiche",
  robots: { index: false, follow: false },
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  const { id } = await searchParams;
  if (!id) notFound();
  const order = await getOrder(id);
  if (!order) notFound();

  return (
    <main className="mx-auto max-w-lg px-4 py-10" data-testid="page-apercu">
      <h1 className="font-serif text-4xl">Votre affiche</h1>
      <p className="mt-3 text-muted-foreground">
        Rien n'est payé. Le film ne se tourne qu'après la commande et votre feu vert sur le scénario.
      </p>
      {order.photoPath ? (
        <img
          src={`/api/photos?path=${encodeURIComponent(order.photoPath)}`}
          alt=""
          className="mt-6 w-full rounded-[28px] border border-border object-cover"
        />
      ) : null}
      <img
        src={order.previewImageUrl || dataUrl(order.previewSvg)}
        alt={`Affiche du conte ${order.draft.recipientFirstName}`}
        className="mt-4 w-full rounded-[28px] border border-border"
      />
      <p className="mt-3 text-xs text-muted-foreground">
        Affiche de travail. Le film sera dessiné avec une intelligence artificielle, puis relu par un humain.
      </p>
      <div className="mt-8">
        <CtaButton href={`/offre?id=${order.id}`}>Voir les durées et payer</CtaButton>
      </div>
      <p className="mt-4 text-sm text-muted-foreground">
        À partir de {euros(3990)} TTC pour 1 min 30. Nous vous avons envoyé le lien à {order.email}.
      </p>
      <p className="mt-6 text-sm">
        <Link className="underline" href="/creer">
          Corriger les réponses
        </Link>
      </p>
    </main>
  );
}
