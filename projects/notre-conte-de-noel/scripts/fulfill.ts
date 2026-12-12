import { persistOrderArtifacts } from "../lib/films.ts";
import { getOrder, listOrders, saveOrder } from "../lib/orders.ts";
import { purgePreviewPhotos } from "../lib/photos.ts";
import { runApprovedToQa, runPaidToScenario, storeRenderOutput } from "../lib/pipeline/index.ts";

const action = process.argv[2] || "list";
const id = process.argv[3];

if (action === "purge-photos") {
  const orders = await listOrders();
  const removed = await purgePreviewPhotos(orders);
  console.log(JSON.stringify({ removed }, null, 2));
  process.exit(0);
}

if (action === "list") {
  const orders = await listOrders();
  console.log(
    JSON.stringify(
      orders.map((o) => ({ id: o.id, status: o.status, email: o.email, amountCents: o.amountCents })),
      null,
      2,
    ),
  );
  process.exit(0);
}

if (!id) {
  console.error("Usage: npm run fulfill -- list | scenario <id> | render <id>");
  process.exit(1);
}

const order = await getOrder(id);
if (!order) {
  console.error("Commande introuvable", id);
  process.exit(1);
}

if (action === "scenario") {
  const result = await runPaidToScenario(order);
  if (result.blockedReason || !result.scenario) {
    console.error(result.blockedReason || "Scénario bloqué.");
    process.exit(1);
  }
  order.scenario = result.scenario;
  order.status = "scenario_ready";
  await persistOrderArtifacts(order.id);
  await saveOrder(order);
  console.log(result);
} else if (action === "render") {
  order.status = "rendering";
  const result = await runApprovedToQa(order);
  await storeRenderOutput(order, result);
  await persistOrderArtifacts(order.id);
  await saveOrder(order);
  console.log(result);
  if (result.blockedReason) process.exit(1);
} else {
  console.error("Action inconnue");
  process.exit(1);
}
