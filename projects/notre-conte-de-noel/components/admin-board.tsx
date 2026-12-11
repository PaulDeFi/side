"use client";

import { useState } from "react";
import type { Order } from "@/lib/orders";
import { euros } from "@/lib/pricing";

export function AdminBoard({ orders }: { orders: Order[] }) {
  const [rows] = useState(orders);
  const [busy, setBusy] = useState<string | null>(null);
  const [log, setLog] = useState<string>("");

  async function call(path: string, body: Record<string, unknown>) {
    setBusy(JSON.stringify(body));
    const res = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const json = (await res.json()) as { error?: string; detail?: string; ok?: boolean };
    setLog(json.error || json.detail || (json.ok ? "ok" : JSON.stringify(json)));
    setBusy(null);
    window.location.reload();
  }

  function Actions({ order }: { order: Order }) {
    const disabled = busy !== null;
    const btn = "min-h-11 w-full rounded-full border border-border px-3 text-sm md:w-auto md:py-1";
    return (
      <div className="grid gap-2">
        <button
          className={btn}
          disabled={disabled}
          onClick={() => call("/api/pipeline", { orderId: order.id, action: "scenario" })}
        >
          Générer scénario
        </button>
        <button
          className={btn}
          disabled={disabled}
          onClick={() => call("/api/admin/approve", { orderId: order.id, kind: "scenario" })}
        >
          Approuver scénario
        </button>
        <button
          className={btn}
          disabled={disabled}
          onClick={() => call("/api/pipeline", { orderId: order.id, action: "render" })}
        >
          Lancer le rendu
        </button>
        <button
          className={btn}
          disabled={disabled}
          onClick={() => call("/api/admin/approve", { orderId: order.id, kind: "film" })}
        >
          QA film OK
        </button>
        <button
          className="min-h-11 w-full rounded-full bg-primary px-3 text-sm text-primary-foreground md:w-auto md:py-1"
          disabled={disabled}
          onClick={() => call("/api/admin/deliver", { orderId: order.id })}
        >
          Livrer
        </button>
      </div>
    );
  }

  return (
    <div className="mt-8">
      {log ? <p className="mb-4 text-sm">{log}</p> : null}

      <ul className="grid gap-4 md:hidden">
        {rows.map((order) => (
          <li key={order.id} className="rounded-3xl border border-border bg-card p-4">
            <p className="font-medium">{order.draft.recipientFirstName || "—"}</p>
            <p className="text-xs text-muted-foreground">{order.email}</p>
            <p className="mt-1 font-mono text-xs">{order.id}</p>
            <p className="mt-2 text-sm">
              {order.status.replaceAll("_", " ")} · {euros(order.amountCents)}
            </p>
            <p className="text-xs text-muted-foreground">{order.utm.utm_campaign || "sans campagne"}</p>
            <div className="mt-3">
              <Actions order={order} />
            </div>
          </li>
        ))}
      </ul>

      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead>
            <tr className="border-b border-border text-muted-foreground">
              <th className="py-2">Commande</th>
              <th>Statut</th>
              <th>Montant</th>
              <th>Campagne</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((order) => (
              <tr key={order.id} className="border-b border-border align-top">
                <td className="py-3">
                  <div className="font-medium">{order.draft.recipientFirstName || "—"}</div>
                  <div className="text-xs text-muted-foreground">{order.email}</div>
                  <div className="text-xs">{order.id.slice(0, 8)}</div>
                </td>
                <td>{order.status.replaceAll("_", " ")}</td>
                <td>{euros(order.amountCents)}</td>
                <td className="text-xs">{order.utm.utm_campaign || "—"}</td>
                <td className="py-3">
                  <Actions order={order} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {rows.length === 0 ? <p className="mt-6 text-muted-foreground">Aucune commande pour l'instant.</p> : null}
    </div>
  );
}
