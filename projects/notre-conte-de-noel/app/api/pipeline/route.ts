import { isAdminRequest } from "@/lib/admin-auth";
import { assertTransition, getOrder, saveOrder } from "@/lib/orders";
import { runApprovedToQa, runPaidToScenario } from "@/lib/pipeline";
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import path from "node:path";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const id = url.searchParams.get("file");
  if (!id) return Response.json({ error: "Fichier manquant." }, { status: 400 });
  const file = path.join(process.cwd(), ".data", "films", id, "final.mp4");
  try {
    await stat(file);
  } catch {
    return Response.json({ error: "Pas encore de film." }, { status: 404 });
  }
  const stream = createReadStream(file);
  return new Response(stream as unknown as ReadableStream, {
    headers: { "Content-Type": "video/mp4" },
  });
}

export async function POST(request: Request) {
  if (!(await isAdminRequest())) return Response.json({ error: "Non autorisé." }, { status: 401 });
  const body = (await request.json()) as { orderId?: string; action?: string };
  const order = body.orderId ? await getOrder(body.orderId) : null;
  if (!order) return Response.json({ error: "Commande introuvable." }, { status: 404 });

  if (body.action === "scenario") {
    if (order.status !== "paid") {
      return Response.json({ error: `Attendu paid, reçu ${order.status}` }, { status: 400 });
    }
    const result = await runPaidToScenario(order);
    order.scenario = result.scenario;
    assertTransition(order.status, "scenario_ready");
    order.status = "scenario_ready";
    await saveOrder(order);
    return Response.json({ ok: true, detail: result.events.map((e) => e.detail).join(" · ") });
  }

  if (body.action === "render") {
    if (order.status !== "scenario_approved") {
      return Response.json({ error: `Attendu scenario_approved, reçu ${order.status}` }, { status: 400 });
    }
    order.status = "rendering";
    const result = await runApprovedToQa(order);
    order.filmPath = result.filmPath;
    order.status = "qa_pending";
    await saveOrder(order);
    return Response.json({ ok: true, detail: result.events.map((e) => e.detail).join(" · ") });
  }

  return Response.json({ error: "Action inconnue." }, { status: 400 });
}
