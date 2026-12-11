"use client";

import { useState } from "react";
import { CLIENT_ERROR, readResponseJson } from "@/lib/api-client";

export function ApproveScenario({
  orderId,
  token,
  status,
}: {
  orderId: string;
  token: string;
  status: string;
}) {
  const [message, setMessage] = useState<string | null>(
    status === "scenario_approved" || status === "rendering" || status === "qa_pending" || status === "qa_approved" || status === "delivered"
      ? "Scénario déjà validé."
      : null,
  );
  const [busy, setBusy] = useState(false);

  async function approve() {
    setBusy(true);
    try {
      const res = await fetch("/api/admin/approve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, token, kind: "scenario-customer" }),
      });
      const json = await readResponseJson<{ error?: string; ok?: boolean }>(res);
      if (!res.ok) throw new Error(json.error || CLIENT_ERROR);
      setMessage("Merci. Le tournage peut commencer. Un humain relira le film avant l'envoi.");
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Erreur");
    } finally {
      setBusy(false);
    }
  }

  if (message) return <p className="mt-8 text-sm">{message}</p>;

  return (
    <button
      type="button"
      className="mt-8 w-full rounded-full bg-primary px-5 py-3 font-semibold text-primary-foreground"
      onClick={approve}
      disabled={busy}
    >
      {busy ? "Envoi…" : "Valider ce scénario"}
    </button>
  );
}
