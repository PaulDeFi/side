import type { Metadata } from "next";
import { cookies } from "next/headers";
import { ADMIN_COOKIE, verifyAdminToken } from "@/lib/admin-auth";
import { listOrders, listPurchases, purchaseCount } from "@/lib/orders";
import { listTestimonials } from "@/lib/testimonials";
import { AdminLogin } from "@/components/admin-login";
import { AdminBoard } from "@/components/admin-board";
import { AdminTestimonials } from "@/components/admin-testimonials";

export const metadata: Metadata = {
  title: "Atelier",
  robots: { index: false, follow: false },
};

export default async function Page() {
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!verifyAdminToken(token)) {
    return (
      <main className="mx-auto max-w-md px-4 py-16">
        <h1 className="font-serif text-3xl">Atelier</h1>
        <p className="mt-2 text-sm text-muted-foreground">Accès réservé.</p>
        <AdminLogin />
      </main>
    );
  }

  const [orders, count, purchases, testimonials] = await Promise.all([
    listOrders(),
    purchaseCount(),
    listPurchases(),
    listTestimonials(),
  ]);
  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="font-serif text-4xl">Commandes</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Achats comptés ici (pas par Meta) : {count}. La livraison exige une QA humaine.
      </p>
      <AdminBoard orders={orders} purchases={purchases} />
      <AdminTestimonials initial={testimonials} />
    </main>
  );
}
