import type { Metadata } from "next";
import Link from "next/link";
import { BRAND } from "@/lib/brand";
import { getOrderByUnsubToken } from "@/lib/orders";

export const metadata: Metadata = {
  title: "Désinscription",
  robots: { index: false, follow: false },
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; ok?: string }>;
}) {
  const { token, ok } = await searchParams;
  const order = token ? await getOrderByUnsubToken(token) : null;
  const done = ok === "1" || Boolean(order?.unsubscribedAt);

  return (
    <main className="mx-auto max-w-lg px-4 py-12" data-testid="page-unsub">
      <h1 className="font-serif text-4xl">Désinscription</h1>
      {!token || !order ? (
        <p className="mt-4 text-muted-foreground">
          Lien invalide. Si des messages continuent, écrivez à {BRAND.email}.
        </p>
      ) : done ? (
        <p className="mt-4 text-muted-foreground" data-testid="unsub-done">
          Vous ne recevrez plus de rappels pour cette commande. Les e-mails transactionnels (paiement, film) restent.
        </p>
      ) : (
        <>
          <p className="mt-4 text-muted-foreground">
            Confirmez pour ne plus recevoir les rappels de cette commande. Les e-mails de paiement et de film restent.
          </p>
          <form action="/api/unsubscribe" method="POST" className="mt-6">
            <input type="hidden" name="token" value={token} />
            <button
              type="submit"
              data-testid="unsub-confirm"
              className="inline-flex min-h-[44px] items-center rounded-full bg-primary px-5 font-semibold text-primary-foreground"
            >
              Confirmer la désinscription
            </button>
          </form>
        </>
      )}
      <p className="mt-6">
        <Link className="inline-flex min-h-[44px] items-center underline" href="/">
          Retour à l'accueil
        </Link>
      </p>
    </main>
  );
}
