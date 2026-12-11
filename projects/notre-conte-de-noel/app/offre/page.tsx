import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { OfferForm } from "@/components/offer-form";
import { getOrder } from "@/lib/orders";

export const metadata: Metadata = {
  title: "Choisir la durée",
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
    <main className="mx-auto max-w-lg px-4 py-10">
      <h1 className="font-serif text-4xl">Votre conte, en une fois</h1>
      <p className="mt-3 text-muted-foreground">
        Pas de prix barré. Les extras déjà choisis dans le questionnaire sont pré-cochés.
      </p>
      <div className="mt-8">
        <OfferForm order={{ id: order.id, extras: order.extras }} />
      </div>
    </main>
  );
}
