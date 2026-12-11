import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { OfferForm } from "@/components/offer-form";
import { DELIVERY, GUARANTEE, ORDER_DEADLINE } from "@/lib/brand";
import { getOrder } from "@/lib/orders";
import { dataUrl } from "@/lib/preview";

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
      <p className="mt-3 text-muted-foreground">Les extras déjà choisis dans le questionnaire sont pré-cochés.</p>
      {order.photoPath ? (
        <img
          src={`/api/photos?path=${encodeURIComponent(order.photoPath)}`}
          alt=""
          className="mt-6 w-full rounded-[28px] border border-border object-cover"
        />
      ) : null}
      <img
        src={order.previewImageUrl || dataUrl(order.previewSvg)}
        alt=""
        className="mt-6 w-full rounded-[28px] border border-border"
      />
      <p className="mt-3 text-sm text-muted-foreground">
        {GUARANTEE.label}, {GUARANTEE.retouchLabel}. {ORDER_DEADLINE.longLabel}. Livraison {DELIVERY.noonLabel}.
      </p>
      <div className="mt-8">
        <OfferForm
          order={{
            id: order.id,
            extras: order.extras,
            previewSvg: order.previewSvg,
            photoPath: order.photoPath,
            email: order.email,
          }}
        />
      </div>
    </main>
  );
}
