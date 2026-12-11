import type { Metadata } from "next";
import Link from "next/link";
import { getOrder, getOrderBySession } from "@/lib/orders";
import { euros } from "@/lib/pricing";

export const metadata: Metadata = {
  title: "Merci",
  robots: { index: false, follow: false },
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string; id?: string }>;
}) {
  const params = await searchParams;
  const order = params.session_id
    ? await getOrderBySession(params.session_id)
    : params.id
      ? await getOrder(params.id)
      : null;

  return (
    <main className="mx-auto max-w-lg px-4 py-12" data-testid="page-merci">
      <h1 className="font-serif text-4xl">L'histoire est chez nous</h1>
      {order ? (
        <>
          <p className="mt-4 text-muted-foreground">
            Commande {order.id.slice(0, 8)} — {euros(order.amountCents)} TTC. Un e-mail part à {order.email}.
          </p>
          <p className="mt-4">
            Prochaine étape : le scénario à relire sous 24 h (1 retouche gratuite). Le film ne tourne qu'après
            votre feu vert, puis une relecture humaine. Livraison garantie avant midi le 24 pour une commande
            standard.
          </p>
        </>
      ) : (
        <p className="mt-4 text-muted-foreground">
          Si le paiement vient de passer, la confirmation arrive par e-mail. Sinon, écrivez à paul@instatech.fr.
        </p>
      )}
      <p className="mt-6 text-sm">
        <Link className="underline" href="/aide">
          Une question ?
        </Link>
      </p>
    </main>
  );
}
