import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BRAND, SITE_URL } from "@/lib/brand";
import { getOrder, orderIsPaid, tokenEquals } from "@/lib/orders";
import { qrSvg } from "@/lib/qr";
import { euros } from "@/lib/pricing";
import { voucherRedeemPath } from "@/lib/vouchers";

export const metadata: Metadata = {
  title: "Carte cadeau",
  robots: { index: false, follow: false },
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ id?: string; token?: string }>;
}) {
  const { id, token } = await searchParams;
  if (!id) notFound();
  const order = await getOrder(id);
  if (!order || !tokenEquals(token, order.customerToken)) notFound();
  const url = `${SITE_URL}${voucherRedeemPath(order.voucherCode)}`;
  const svg = qrSvg(url);
  return (
    <main className="mx-auto max-w-md px-4 py-10 print:max-w-none" data-testid="page-gift-card">
      <p className="text-sm uppercase tracking-[0.18em] text-gold">{BRAND.name}</p>
      <h1 className="mt-2 font-serif text-4xl">Carte cadeau</h1>
      <p className="mt-3 text-muted-foreground">
        {orderIsPaid(order) ? `${euros(order.amountCents)} TTC — ` : ""}
        Le destinataire crée le film avant le 21 décembre, 23 h 59.
      </p>
      <div
        className="mx-auto mt-8 w-60"
        data-testid="gift-qr"
        dangerouslySetInnerHTML={{ __html: svg }}
      />
      <p className="mt-4 break-all text-center text-sm" data-testid="gift-url">
        {url}
      </p>
      <p className="mt-2 break-all text-center text-xs text-muted-foreground" data-testid="gift-code">
        Code du bon : {order.voucherCode}
      </p>
      <p className="mt-8 text-sm text-muted-foreground">
        Imprimez cette page (PDF du navigateur). Le QR ouvre le questionnaire avec le bon déjà appliqué.
      </p>
    </main>
  );
}
