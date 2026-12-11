import type { Metadata } from "next";
import { OfferForm } from "@/components/offer-form";
import { OrderMissing } from "@/components/order-missing";
import { PosterFrame } from "@/components/poster-frame";
import { DELIVERY, GUARANTEE, ORDER_DEADLINE } from "@/lib/brand";
import { getOrder } from "@/lib/orders";
import { dataUrl } from "@/lib/preview";
import { generateStoryPreview } from "@/lib/chapters";
import { saveOrder } from "@/lib/orders";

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
  if (!id) return <OrderMissing />;
  const order = await getOrder(id);
  if (!order) return <OrderMissing />;

  let story = order.storyPreview;
  if (!story || story.chapters.length < 6) {
    story = await generateStoryPreview(order.draft);
    order.storyPreview = story;
    await saveOrder(order);
  }

  return (
    <main className="mx-auto max-w-lg px-4 py-10">
      <h1 className="font-serif text-4xl">Votre conte, en une fois</h1>
      <p className="mt-3 text-muted-foreground">
        Chanson et livre ne sont pré-cochés que si vous avez dit oui au questionnaire.
      </p>
      <PosterFrame src={order.previewImageUrl || dataUrl(order.previewSvg)} alt="" />
      <section className="mt-8 rounded-3xl border border-border bg-card p-5" data-testid="story-preview">
        <p className="font-serif text-xl">{story.opening}</p>
        <ol className="mt-4 list-decimal space-y-1 pl-5 text-sm">
          {story.chapters.map((heading) => (
            <li key={heading}>{heading}</li>
          ))}
        </ol>
      </section>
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
            draft: order.draft,
          }}
        />
      </div>
    </main>
  );
}
