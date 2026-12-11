import Link from "next/link";

export function OrderMissing() {
  return (
    <main className="mx-auto max-w-lg px-4 py-12" data-testid="order-missing">
      <h1 className="font-serif text-4xl">Commande introuvable</h1>
      <p className="mt-4 text-muted-foreground">
        Cette commande n'est pas accessible depuis cet écran. Sur l'hébergement, un aperçu peut vivre seulement le
        temps d'une instance. Rouvrez le lien reçu par e-mail, ou recommencez le questionnaire.
      </p>
      <p className="mt-8">
        <Link
          href="/creer"
          className="inline-flex min-h-[44px] items-center rounded-full bg-primary px-5 font-semibold text-primary-foreground"
        >
          Recommencer le questionnaire
        </Link>
      </p>
      <p className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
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

export default OrderMissing;
