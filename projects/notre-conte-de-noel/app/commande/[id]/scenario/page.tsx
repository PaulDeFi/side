import type { Metadata } from "next";
import { ApproveScenario } from "@/components/approve-scenario";
import { OrderMissing } from "@/components/order-missing";
import { getOrder } from "@/lib/orders";

export const metadata: Metadata = {
  title: "Scénario",
  robots: { index: false, follow: false },
};

export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ token?: string }>;
}) {
  const { id } = await params;
  const { token } = await searchParams;
  const order = await getOrder(id);
  if (!order || token !== order.customerToken) return <OrderMissing />;

  return (
    <main className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="font-serif text-4xl">{order.scenario?.title || "Votre scénario arrive"}</h1>
      {order.scenario ? (
        <>
          <p className="mt-4 text-muted-foreground">{order.scenario.synopsis}</p>
          <ol className="mt-8 space-y-4">
            {order.scenario.chapters.map((chapter) => (
              <li key={chapter.heading} className="rounded-3xl border border-border bg-card p-4">
                <h2 className="font-serif text-2xl">{chapter.heading}</h2>
                <p className="mt-2">{chapter.narration}</p>
                <p className="mt-2 text-sm text-muted-foreground">Image : {chapter.visual}</p>
              </li>
            ))}
          </ol>
          <ApproveScenario orderId={order.id} token={order.customerToken} status={order.status} />
        </>
      ) : (
        <p className="mt-6">Le scénario n'est pas encore prêt. Vous recevrez un e-mail.</p>
      )}
    </main>
  );
}
