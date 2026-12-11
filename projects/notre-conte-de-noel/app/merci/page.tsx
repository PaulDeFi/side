import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { PosterFrame } from "@/components/poster-frame";
import { PurchasePixel } from "@/components/purchase-pixel";
import { DELIVERY, SCENARIO_VALIDATION } from "@/lib/brand";
import { getOrder, getOrderBySession, giftCardPath, orderIsPaid } from "@/lib/orders";
import { dataUrl } from "@/lib/preview";
import { euros } from "@/lib/pricing";
import { sessionIsPaid } from "@/lib/stripe";

export const metadata: Metadata = {
  title: "Commande",
  robots: { index: false, follow: false },
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string; id?: string }>;
}) {
  const params = await searchParams;
  if (!params.session_id && !params.id) {
    redirect("/");
  }
  const order = params.session_id
    ? await getOrderBySession(params.session_id)
    : params.id
      ? await getOrder(params.id)
      : null;
  if (params.id && !params.session_id && !order) notFound();
  const stripePaid = params.session_id ? await sessionIsPaid(params.session_id) : false;
  const paid = Boolean(order && (orderIsPaid(order) || stripePaid));

  return (
    <main className="mx-auto max-w-lg px-4 py-12" data-testid={paid ? "page-merci" : "page-merci-unpaid"}>
      {paid && order ? (
        <>
          <h1 className="font-serif text-4xl">Merci, votre commande est confirmée</h1>
          <p className="mt-4 text-muted-foreground">
            Commande <code data-testid="order-id">{order.id}</code> — {euros(order.amountCents)} TTC.
          </p>
          <PurchasePixel id={order.id} amountCents={order.amountCents} paid />
          <PosterFrame
            src={order.previewImageUrl || dataUrl(order.previewSvg)}
            alt={`Affiche de la commande ${order.id}`}
          />
          <p className="mt-4">
            Nous vous avons envoyé le lien à {order.email}. Vérifiez vos spams si rien n'arrive.
          </p>
          {order.productKind === "voucher" ? (
            <p className="mt-4">
              <Link className="inline-flex min-h-[44px] items-center underline" href={giftCardPath(order)}>
                Télécharger la carte cadeau (PDF / impression)
              </Link>
            </p>
          ) : (
            <p className="mt-4">
              Prochaine étape : le scénario à relire sous {SCENARIO_VALIDATION.label} (1 retouche gratuite). Le
              film ne tourne qu'après votre feu vert, puis une relecture humaine. Livraison garantie{" "}
              {DELIVERY.noonLabel} pour une commande standard.
            </p>
          )}
          {order.productKind !== "voucher" ? (
            <p className="mt-4">
              <Link
                className="inline-flex min-h-[44px] items-center underline"
                href={`/commande/${order.id}/scenario?token=${order.customerToken}`}
              >
                Ouvrir le scénario dès qu'il est prêt
              </Link>
            </p>
          ) : null}
        </>
      ) : (
        <>
          <h1 className="font-serif text-4xl">{order ? "Paiement non confirmé" : "Commande introuvable"}</h1>
          <p className="mt-4 text-muted-foreground">
            {order
              ? "Cette commande n'est pas encore payée. Aucun achat n'est enregistré."
              : "Aucun identifiant de commande valide. Rien n'a été débité ici."}
          </p>
        </>
      )}
      <p className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm">
        <Link className="inline-flex min-h-[44px] items-center underline" href="/">
          Retour à l'accueil
        </Link>
        <Link className="inline-flex min-h-11 min-w-11 items-center justify-center underline" href="/aide">
          Aide
        </Link>
      </p>
    </main>
  );
}
