import type { Metadata } from "next";
import Link from "next/link";
import { PosterFrame } from "@/components/poster-frame";
import { PurchasePixel } from "@/components/purchase-pixel";
import { DELIVERY, SCENARIO_VALIDATION } from "@/lib/brand";
import { getOrder, getOrderBySession } from "@/lib/orders";
import { dataUrl } from "@/lib/preview";
import { euros } from "@/lib/pricing";

export const metadata: Metadata = {
  title: "Commande confirmée",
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
      <h1 className="font-serif text-4xl">Merci, votre commande est confirmée</h1>
      {order ? (
        <>
          <p className="mt-4 text-muted-foreground">
            Commande <code data-testid="order-id">{order.id}</code> — {euros(order.amountCents)} TTC.
          </p>
          <PurchasePixel id={order.id} amountCents={order.amountCents} />
          <PosterFrame
            src={order.previewImageUrl || dataUrl(order.previewSvg)}
            alt={`Affiche de la commande ${order.id}`}
          />
          <p className="mt-4">
            Nous vous avons envoyé le lien à {order.email}. Vérifiez vos spams si rien n'arrive.
          </p>
          <p className="mt-4">
            Prochaine étape : le scénario à relire sous {SCENARIO_VALIDATION.label} (1 retouche gratuite). Le
            film ne tourne qu'après votre feu vert, puis une relecture humaine. Livraison garantie{" "}
            {DELIVERY.noonLabel} pour une commande standard.
          </p>
          <p className="mt-4">
            <Link className="underline" href={`/commande/${order.id}/scenario?token=${order.customerToken}`}>
              Ouvrir le scénario dès qu'il est prêt
            </Link>
          </p>
        </>
      ) : (
        <p className="mt-4 text-muted-foreground">
          Si le paiement vient de passer, la confirmation arrive par e-mail. Vérifiez vos spams. Sinon, écrivez à
          paul@instatech.fr.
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
