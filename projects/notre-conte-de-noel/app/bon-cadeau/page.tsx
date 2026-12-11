import type { Metadata } from "next";
import { VoucherForm } from "@/components/voucher-form";
import { VOUCHER, euros } from "@/lib/pricing";

export const metadata: Metadata = {
  title: "Bon cadeau",
};

export default function Page() {
  return (
    <main className="mx-auto max-w-lg px-4 py-10" data-testid="page-voucher">
      <h1 className="font-serif text-4xl">Un bon, pour plus tard</h1>
      <p className="mt-3 text-muted-foreground">
        {VOUCHER.pitch} {euros(VOUCHER.priceCents)} TTC — le montant d'un conte de 3 minutes.
      </p>
      <div className="mt-8">
        <VoucherForm />
      </div>
    </main>
  );
}
