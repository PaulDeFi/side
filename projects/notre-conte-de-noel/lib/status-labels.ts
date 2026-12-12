import type { OrderStatus } from "./orders.ts";

/** Libellés client. Jamais le statut interne brut (qa_pending, …). */
export const STATUS_LABELS: Record<OrderStatus, string> = {
  preview: "Aperçu prêt",
  pending_payment: "Paiement en attente",
  paid: "Commande payée",
  scenario_ready: "Scénario à relire",
  scenario_approved: "Scénario validé",
  rendering: "Film en cours de fabrication",
  qa_pending: "Relecture humaine",
  qa_approved: "Prêt à livrer",
  delivered: "Film livré",
  refunded: "Remboursée",
  cancelled: "Annulée",
};

export function statusLabel(status: OrderStatus | string): string {
  return STATUS_LABELS[status as OrderStatus] || "En cours";
}
