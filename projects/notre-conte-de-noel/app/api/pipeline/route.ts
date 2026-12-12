import { isAdminRequest } from "@/lib/admin-auth";
import { verifyFilmAccess } from "@/lib/film-access";
import { readRequestJson, withJson } from "@/lib/http";
import { assertTransition, getOrder, invalidOrderIdResponse, isOrderId, saveOrder } from "@/lib/orders";
import { assemblyRunsHere } from "@/lib/pipeline/ffmpeg";
import { runApprovedToQa, runPaidToScenario } from "@/lib/pipeline";
import { writableDataDir } from "@/lib/storage";
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import path from "node:path";

export const GET = withJson(async (request: Request) => {
  const url = new URL(request.url);
  const signed = verifyFilmAccess(url.searchParams.get("t"));
  const fileParam = url.searchParams.get("file");
  const customer = url.searchParams.get("customer");
  let orderId: string | null = signed?.orderId ?? null;

  if (!orderId && fileParam && (await isAdminRequest())) {
    if (!isOrderId(fileParam)) {
      return Response.json({ error: "Commande introuvable." }, { status: 400 });
    }
    orderId = fileParam;
  }
  if (!orderId && fileParam && customer) {
    const badFile = invalidOrderIdResponse(fileParam);
    if (badFile) return badFile;
    const order = await getOrder(fileParam);
    if (order && order.customerToken === customer) orderId = order.id;
  }
  if (!orderId) {
    return Response.json({ error: "Lien de film incomplet." }, { status: 401 });
  }

  const file = path.join(writableDataDir(), "films", orderId, "final.mp4");
  try {
    await stat(file);
  } catch {
    return Response.json({ error: "Pas encore de film." }, { status: 404 });
  }
  const stream = createReadStream(file);
  return new Response(stream as unknown as ReadableStream, {
    headers: { "Content-Type": "video/mp4" },
  });
});

export const POST = withJson(async (request: Request) => {
  if (!(await isAdminRequest())) return Response.json({ error: "Non autorisé." }, { status: 401 });
  const parsed = await readRequestJson<{ orderId?: string; action?: string }>(request);
  if (!parsed.ok) return parsed.response;
  const body = parsed.value;
  const badId = invalidOrderIdResponse(body.orderId);
  if (badId) return badId;
  const order = body.orderId ? await getOrder(body.orderId) : null;
  if (!order) return Response.json({ error: "Commande introuvable." }, { status: 404 });

  if (body.action === "scenario") {
    if (order.status !== "paid") {
      return Response.json({ error: `Attendu paid, reçu ${order.status}` }, { status: 400 });
    }
    const result = await runPaidToScenario(order);
    if (result.blockedReason || !result.scenario) {
      return Response.json({ error: result.blockedReason || "Scénario bloqué." }, { status: 409 });
    }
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
    if (!assemblyRunsHere()) {
      return Response.json(
        {
          error:
            "L'assemblage ffmpeg ne tourne pas dans la fonction Vercel. Lancez : npm run fulfill -- render " +
            order.id,
        },
        { status: 409 },
      );
    }
    order.status = "rendering";
    const result = await runApprovedToQa(order);
    order.filmPath = result.filmPath;
    order.status = result.blockedReason ? "rendering" : "qa_pending";
    await saveOrder(order);
    return Response.json({
      ok: !result.blockedReason,
      detail: result.events.map((e) => e.detail).join(" · "),
      blockedReason: result.blockedReason,
    });
  }

  return Response.json({ error: "Action inconnue." }, { status: 400 });
});
