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

  return (
    <div className="mt-8 overflow-x-auto">
      {log ? <p className="mb-4 text-sm">{log}</p> : null}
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
              <td className="space-y-1 py-3">
                <button
                  className="block rounded-full border border-border px-3 py-1"
                  disabled={busy !== null}
                  onClick={() => call("/api/pipeline", { orderId: order.id, action: "scenario" })}
                >
                  Générer scénario
                </button>
                <button
                  className="block rounded-full border border-border px-3 py-1"
                  disabled={busy !== null}
                  onClick={() => call("/api/admin/approve", { orderId: order.id, kind: "scenario" })}
                >
                  Approuver scénario
                </button>
                <button
                  className="block rounded-full border border-border px-3 py-1"
                  disabled={busy !== null}
                  onClick={() => call("/api/pipeline", { orderId: order.id, action: "render" })}
                >
                  Lancer le rendu
                </button>
                <button
                  className="block rounded-full border border-border px-3 py-1"
                  disabled={busy !== null}
                  onClick={() => call("/api/admin/approve", { orderId: order.id, kind: "film" })}
                >
                  QA film OK
                </button>
                <button
                  className="block rounded-full bg-primary px-3 py-1 text-primary-foreground"
                  disabled={busy !== null}
                  onClick={() => call("/api/admin/deliver", { orderId: order.id })}
                >
                  Livrer
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {rows.length === 0 ? <p className="mt-6 text-muted-foreground">Aucune commande pour l'instant.</p> : null}
    </div>
  );
}
