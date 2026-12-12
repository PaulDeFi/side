import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { signFilmAccess, verifyFilmAccess } from "@/lib/film-access";
import { isLocalFilmPath, signedFilmUrl } from "@/lib/films";
import { getOrder } from "@/lib/orders";
import { statusLabel } from "@/lib/status-labels";

export const metadata: Metadata = {
  title: "Votre film",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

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

  const pipelineSrc = `/api/pipeline?t=${encodeURIComponent(signFilmAccess(order.id))}`;
  const stored =
    order.filmPath && !isLocalFilmPath(order.filmPath) ? await signedFilmUrl(order.filmPath) : null;
  const filmSrc = stored || pipelineSrc;
  const poster =
    order.posterPath && !isLocalFilmPath(order.posterPath) ? await signedFilmUrl(order.posterPath) : undefined;

  return (
    <main className="mx-auto max-w-3xl px-4 py-10" lang="fr">
      <h1 className="font-serif text-4xl">{order.scenario?.title || "Votre film"}</h1>
      <p className="mt-3 text-sm text-muted-foreground">Film généré par IA. Usage privé. Ne pas revendre.</p>
      {order.status === "delivered" && order.filmPath ? (
        <video className="mt-6 w-full rounded-3xl bg-night" controls src={filmSrc} poster={poster || undefined} />
      ) : (
        <p className="mt-8 rounded-3xl border border-border bg-card p-6">
          Le film n'est pas encore livré ({statusLabel(order.status)}). Il part après la relecture humaine.
        </p>
      )}
    </main>
  );
}
