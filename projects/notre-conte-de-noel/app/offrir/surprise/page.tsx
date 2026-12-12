import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { recipientFilmPath, verifyGiftAccess } from "@/lib/film-access";
import { getOrder, orderIsPaid } from "@/lib/orders";
import { voucherRedeemPath } from "@/lib/vouchers";

export const metadata: Metadata = {
  title: "La surprise",
  robots: { index: false, follow: false },
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ id?: string; token?: string; t?: string; code?: string }>;
}) {
  const { id, token, t, code } = await searchParams;
  if (code) redirect(voucherRedeemPath(code));
  const signed = verifyGiftAccess(t || token);
  if (!signed) notFound();
  const order = await getOrder(signed.orderId);
  if (!order) notFound();
  if (id && id !== order.id) notFound();
  const ready = orderIsPaid(order) && order.status === "delivered" && order.filmPath;
  const watch = ready ? recipientFilmPath(order.id) : null;
  return (
    <main className="mx-auto max-w-lg px-4 py-12" data-testid="page-surprise">
      <h1 className="font-serif text-4xl">C'est le moment</h1>
      <p className="mt-4 text-muted-foreground">
        Un conte animé, fabriqué pour vous. Trois minutes tout au plus. Baissez la lumière.
      </p>
      {watch ? (
        <p className="mt-6">
          <Link className="inline-flex min-h-12 items-center rounded-full bg-primary px-5 font-semibold text-primary-foreground" href={watch} data-testid="surprise-watch">
            Lancer le film
          </Link>
        </p>
      ) : (
        <p className="mt-6 text-muted-foreground" data-testid="surprise-pending">
          Le lien du film arrive par e-mail dès qu'il est prêt. En attendant, gardez cette page pour le 24.
        </p>
      )}
      <section className="mt-8 rounded-3xl border border-border bg-card p-5">
        <h2 className="font-serif text-2xl">Sur la télé</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-muted-foreground">
          <li>Diffusez depuis le téléphone (AirPlay, Chromecast) ou branchez un câble.</li>
          <li>Plein écran, volume TV.</li>
          <li>Le lien n'est pas public : ne le postez pas.</li>
        </ul>
      </section>
    </main>
  );
}
