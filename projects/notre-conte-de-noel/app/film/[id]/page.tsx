import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { signFilmAccess, verifyFilmAccess } from "@/lib/film-access";
import { getOrder } from "@/lib/orders";

export const metadata: Metadata = {
  title: "Votre film",
  robots: { index: false, follow: false },
};

export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ token?: string; t?: string }>;
}) {
  const { id } = await params;
  const { token, t } = await searchParams;
  const order = await getOrder(id);
  if (!order) notFound();
  const signed = verifyFilmAccess(t);
  const buyer = Boolean(token && token === order.customerToken);
  if (!buyer && signed?.orderId !== order.id) notFound();

  const filmSrc = `/api/pipeline?t=${encodeURIComponent(signFilmAccess(order.id))}`;

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="font-serif text-4xl">{order.scenario?.title || "Votre conte"}</h1>
      <p className="mt-3 text-sm text-muted-foreground">Film généré par IA. Usage privé. Ne pas revendre.</p>
      {order.status === "delivered" && order.filmPath ? (
        <video className="mt-6 w-full rounded-3xl bg-night" controls src={filmSrc} />
      ) : (
        <p className="mt-8 rounded-3xl border border-border bg-card p-6">
          Le film n'est pas encore livré (statut : {order.status.replaceAll("_", " ")}). Il part après la relecture
          humaine.
        </p>
      )}
    </main>
  );
}
