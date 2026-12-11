import type { Metadata } from "next";
import Link from "next/link";
import { getOrderByUnsubToken, saveOrder } from "@/lib/orders";

export const metadata: Metadata = {
  title: "Désinscription",
  robots: { index: false, follow: false },
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  const order = token ? await getOrderByUnsubToken(token) : null;
  if (order && !order.unsubscribedAt) {
    order.unsubscribedAt = new Date().toISOString();
    order.draft.reminderOptIn = false;
    await saveOrder(order);
  }
  return (
    <main className="mx-auto max-w-lg px-4 py-12" data-testid="page-unsub">
      <h1 className="font-serif text-4xl">Désinscription</h1>
      <p className="mt-4 text-muted-foreground">
        {order
          ? "Vous ne recevrez plus de rappels pour cette commande. Les e-mails transactionnels (paiement, film) restent."
          : "Lien invalide ou déjà utilisé. Si des messages continuent, écrivez à paul@instatech.fr."}
      </p>
      <p className="mt-6">
        <Link className="underline" href="/">
          Retour à l'accueil
        </Link>
      </p>
    </main>
  );
}
