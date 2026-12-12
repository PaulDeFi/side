import { createHash, randomUUID, timingSafeEqual } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { CLIENT_ERROR } from "./http.ts";
import { ensureDataDir, supabaseConfigured, warnIfNoSupabase } from "./storage.ts";
import type { Draft } from "./funnel.ts";
import { computeTotalCents, VOUCHER, type DurationId, type ExtraId, type ProductKind } from "./pricing.ts";
import type { StoryPreview } from "./chapters.ts";
import type { Utm } from "./utm.ts";
import { EMPTY_UTM, normalizeUtm } from "./utm.ts";
import { PHOTO_RETENTION } from "./brand.ts";

export const ORDER_STATUSES = [
  "preview",
  "pending_payment",
  "paid",
  "scenario_ready",
  "scenario_approved",
  "rendering",
  "qa_pending",
  "qa_approved",
  "delivered",
  "refunded",
  "cancelled",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export type ScenarioChapter = {
  heading: string;
  narration: string;
  visual: string;
  /** Rôle du plan : hook, world, trigger, stake, obstacle, humour, peak, emotion, ending, dedication. */
  slot?: string;
  /** Type de plan pour les réglages de voix : hook, wonder, action, humour, dialogue, tender, climax, outro. */
  planType?: string;
  /** Durée visée du plan en secondes (3,5 à 8). */
  durationS?: number;
  /** Indication de jeu eleven_v3 entre crochets, en anglais. */
  voiceTag?: string;
};

export type Scenario = {
  title: string;
  synopsis: string;
  chapters: ScenarioChapter[];
  phoneticNames: string[];
  /** Graphie phonétique française par prénom (ex. { "Maëlys": "Maé-lisse" }), appliquée avant la synthèse vocale. */
  phoneticAliases?: Record<string, string>;
  /** Détails anodins ajoutés par le modèle, jamais des souvenirs « sérieux ». */
  inventedDetails?: string[];
  /** Carte finale à l'écran : « Pour X. Avec amour, Y. Joyeux Noël ». */
  endCard?: string;
  generatedAt: string;
  model: string;
};

export type Order = {
  id: string;
  status: OrderStatus;
  email: string;
  draft: Draft;
  duration: DurationId;
  extras: Partial<Record<ExtraId, boolean>>;
  productKind: ProductKind;
  amountCents: number;
  storyPreview?: StoryPreview;
  unsubToken: string;
  remindersSent?: string[];
  unsubscribedAt?: string;
  currency: "eur";
  utm: Utm;
  eventId: string;
  clientIp?: string;
  userAgent?: string;
  stripeSessionId?: string;
  stripePaymentIntent?: string;
  previewSvg: string;
  previewImageUrl?: string;
  scenario?: Scenario;
  filmPath?: string;
  posterPath?: string;
  photoPath?: string;
  customerToken: string;
  voucherCode: string;
  giftPaid?: boolean;
  redeemedVoucherId?: string;
  redeemedByOrderId?: string;
  redeemedAt?: string;
  photosDeleteAfter: string;
  filmDeleteAfter: string;
  createdAt: string;
  updatedAt: string;
  paidAt?: string;
  deliveredAt?: string;
  qaNote?: string;
  /** Dernier rapport de contrôle qualité du rendu (persisté avec la commande : le disque Vercel est éphémère). */
  qualityReport?: { ok: boolean; at?: string; checks: { id: string; ok: boolean; detail: string }[] };
};

const PHOTO_DAYS = Number(process.env.PHOTO_RETENTION_DAYS || 30);
const FILM_DAYS = Number(process.env.FILM_RETENTION_DAYS || 365);

export function addDays(iso: string, days: number): string {
  const d = new Date(iso);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString();
}

/** Horloge photos / film : 30 jours après la livraison, pas après la création. */
export function applyDeliveryRetention(order: Order, now: string): void {
  order.deliveredAt = now;
  order.photosDeleteAfter = addDays(now, PHOTO_DAYS);
  order.filmDeleteAfter = addDays(now, FILM_DAYS);
}

export function newOrderId(): string {
  return randomUUID();
}

export function createOrderInput(params: {
  email: string;
  draft: Draft;
  duration?: DurationId;
  extras?: Partial<Record<ExtraId, boolean>>;
  productKind?: ProductKind;
  storyPreview?: StoryPreview;
  utm?: Utm;
  previewSvg: string;
  previewImageUrl?: string;
  clientIp?: string;
  userAgent?: string;
  now?: string;
}): Order {
  const now = params.now ?? new Date().toISOString();
  const extras = params.extras ?? params.draft.extras;
  const duration = params.duration ?? "180";
  const productKind = params.productKind ?? (duration === "pack" ? "pack" : "film");
  const id = newOrderId();
  return {
    id,
    status: "preview",
    email: params.email.trim().toLowerCase(),
    draft: params.draft,
    duration,
    extras,
    productKind,
    amountCents:
      productKind === "voucher"
        ? VOUCHER.priceCents
        : computeTotalCents(duration, extras, params.draft.extraKids || 0),
    storyPreview: params.storyPreview,
    unsubToken: randomUUID(),
    voucherCode: randomUUID().replaceAll("-", "").slice(0, 12),
    remindersSent: [],
    currency: "eur",
    utm: params.utm ?? EMPTY_UTM,
    eventId: id,
    clientIp: params.clientIp,
    userAgent: params.userAgent,
    previewSvg: params.previewSvg,
    previewImageUrl: params.previewImageUrl,
    photoPath: params.draft.photoPath || undefined,
    customerToken: randomUUID(),
    photosDeleteAfter: addDays(now, PHOTO_RETENTION.previewDays),
    filmDeleteAfter: addDays(now, FILM_DAYS),
    createdAt: now,
    updatedAt: now,
  };
}

async function ordersFile(): Promise<string> {
  const dir = await ensureDataDir();
  return path.join(dir, "orders.json");
}

export type PurchaseRecord = { orderId: string; amountCents: number; utm: Utm; at: string };

type Store = { orders: Order[]; purchases: PurchaseRecord[] };

async function readStore(): Promise<Store> {
  try {
    const raw = await readFile(await ordersFile(), "utf8");
    return JSON.parse(raw) as Store;
  } catch {
    return { orders: [], purchases: [] };
  }
}

async function writeStore(store: Store): Promise<void> {
  try {
    const file = await ordersFile();
    await writeFile(file, JSON.stringify(store, null, 2), "utf8");
  } catch (error) {
    console.error("[orders] fallback local", error);
    throw new Error(CLIENT_ERROR);
  }
}

function supabaseEnabled(): boolean {
  return supabaseConfigured();
}

function failPublic(label: string, message: string): never {
  console.error(`[orders] ${label}`, message);
  throw new Error(CLIENT_ERROR);
}

export const PAID_STATUSES: OrderStatus[] = [
  "paid",
  "scenario_ready",
  "scenario_approved",
  "rendering",
  "qa_pending",
  "qa_approved",
  "delivered",
];

export function orderIsPaid(order: Pick<Order, "status" | "paidAt">): boolean {
  if (order.status === "preview" || order.status === "pending_payment" || order.status === "cancelled") {
    return false;
  }
  if (order.status === "refunded") return false;
  return Boolean(order.paidAt) || PAID_STATUSES.includes(order.status);
}

/** Même e-mail + mêmes prénoms + destinataire dans les 2 minutes → même aperçu. */
export function previewFingerprint(
  email: string,
  draft: Pick<Draft, "recipient" | "recipientFirstName" | "buyerFirstName" | "occasion" | "extras" | "extraKids">,
): string {
  return createHash("sha256")
    .update(
      JSON.stringify({
        email: email.trim().toLowerCase(),
        recipient: draft.recipient,
        r: draft.recipientFirstName.trim().toLowerCase(),
        b: draft.buyerFirstName.trim().toLowerCase(),
        o: draft.occasion,
        extras: {
          song: Boolean(draft.extras?.song),
          book: Boolean(draft.extras?.book),
          letter: Boolean(draft.extras?.letter),
          extraPerson: Boolean(draft.extras?.extraPerson),
        },
        extraKids: Number(draft.extraKids) || 0,
      }),
    )
    .digest("hex")
    .slice(0, 32);
}

export async function findRecentPreview(email: string, draft: Draft, withinMs = 120_000): Promise<Order | null> {
  const needle = email.trim().toLowerCase();
  if (!needle) return null;
  const key = previewFingerprint(needle, draft);
  const since = Date.now() - withinMs;
  const orders = await listOrders();
  return (
    orders.find(
      (order) =>
        order.status === "preview" &&
        order.email.trim().toLowerCase() === needle &&
        Date.parse(order.createdAt) >= since &&
        previewFingerprint(order.email, order.draft) === key,
    ) ?? null
  );
}

export async function saveOrder(order: Order): Promise<Order> {
  if (!supabaseEnabled()) warnIfNoSupabase("orders.save");
  if (supabaseEnabled()) {
    const { getSupabase } = await import("./supabase.ts");
    const sb = getSupabase();
    const { error } = await sb.from("orders").upsert(toRow(order));
    if (error) failPublic("save", error.message);
    return order;
  }
  const store = await readStore();
  const i = store.orders.findIndex((o) => o.id === order.id);
  if (i >= 0) store.orders[i] = order;
  else store.orders.unshift(order);
  await writeStore(store);
  return order;
}

/** UUID canonique (randomUUID). Un id hors format ne part jamais vers Postgres. */
export const ORDER_ID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Comparaison en temps constant. Un token absent ou trop court ne matche jamais. */
export function tokenEquals(given: unknown, expected: string): boolean {
  if (typeof given !== "string" || !expected) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export function giftCardPath(order: Pick<Order, "id" | "customerToken">): string {
  return `/carte-cadeau?id=${encodeURIComponent(order.id)}&token=${encodeURIComponent(order.customerToken)}`;
}

export function isOrderId(value: unknown): value is string {
  return typeof value === "string" && ORDER_ID_RE.test(value);
}

/** 400 générique si un id est fourni mais n'est pas un UUID. */
export function invalidOrderIdResponse(id: unknown): Response | null {
  if (id == null || id === "") return null;
  if (isOrderId(id)) return null;
  return Response.json({ error: "Commande introuvable." }, { status: 400 });
}

export async function getOrder(id: string): Promise<Order | null> {
  if (!isOrderId(id)) return null;
  try {
    if (supabaseEnabled()) {
      const { getSupabase } = await import("./supabase.ts");
      const sb = getSupabase();
      const { data, error } = await sb.from("orders").select("*").eq("id", id).maybeSingle();
      if (error) {
        console.error("[orders] get", error.message);
        return null;
      }
      return data ? fromRow(data as Record<string, unknown>) : null;
    }
    const store = await readStore();
    return store.orders.find((o) => o.id === id) ?? null;
  } catch (error) {
    console.error("[orders] get", error);
    return null;
  }
}

export async function getOrderByVoucherCode(code: string): Promise<Order | null> {
  if (!code) return null;
  const needle = code.trim().toLowerCase();
  if (supabaseEnabled()) {
    const orders = await listOrders();
    return orders.find((o) => (o.voucherCode || "").toLowerCase() === needle) ?? null;
  }
  const store = await readStore();
  return store.orders.find((o) => (o.voucherCode || "").toLowerCase() === needle) ?? null;
}

export async function getOrderByUnsubToken(token: string): Promise<Order | null> {
  if (!token) return null;
  if (supabaseEnabled()) {
    const orders = await listOrders();
    return orders.find((o) => o.unsubToken === token || o.customerToken === token) ?? null;
  }
  const store = await readStore();
  return store.orders.find((o) => o.unsubToken === token || o.customerToken === token) ?? null;
}

export async function getOrderBySession(sessionId: string): Promise<Order | null> {
  try {
    if (supabaseEnabled()) {
      const { getSupabase } = await import("./supabase.ts");
      const sb = getSupabase();
      const { data, error } = await sb
        .from("orders")
        .select("*")
        .eq("stripe_session_id", sessionId)
        .maybeSingle();
      if (error) {
        console.error("[orders] session", error.message);
        return null;
      }
      return data ? fromRow(data as Record<string, unknown>) : null;
    }
    const store = await readStore();
    return store.orders.find((o) => o.stripeSessionId === sessionId) ?? null;
  } catch (error) {
    console.error("[orders] session", error);
    return null;
  }
}

export async function listOrders(): Promise<Order[]> {
  if (supabaseEnabled()) {
    const { getSupabase } = await import("./supabase.ts");
    const sb = getSupabase();
    const { data, error } = await sb.from("orders").select("*").order("created_at", { ascending: false }).limit(200);
    if (error) failPublic("list", error.message);
    return (data ?? []).map((row) => fromRow(row as Record<string, unknown>));
  }
  const store = await readStore();
  return store.orders;
}

export async function recordPurchase(order: Order): Promise<void> {
  if (supabaseEnabled()) {
    const { getSupabase } = await import("./supabase.ts");
    const sb = getSupabase();
    const { error } = await sb.from("purchases").insert({
      order_id: order.id,
      amount_cents: order.amountCents,
      utm: order.utm,
      event_id: order.eventId,
    });
    if (error) failPublic("purchase", error.message);
    return;
  }
  const store = await readStore();
  if (store.purchases.some((p) => p.orderId === order.id)) return;
  store.purchases.unshift({
    orderId: order.id,
    amountCents: order.amountCents,
    utm: order.utm,
    at: new Date().toISOString(),
  });
  const i = store.orders.findIndex((o) => o.id === order.id);
  if (i >= 0) store.orders[i] = order;
  await writeStore(store);
}

export async function listPurchases(): Promise<PurchaseRecord[]> {
  if (supabaseEnabled()) {
    const { getSupabase } = await import("./supabase.ts");
    const sb = getSupabase();
    const { data, error } = await sb.from("purchases").select("*").order("created_at", { ascending: false }).limit(500);
    if (error) failPublic("purchases", error.message);
    return (data ?? []).map((row) => {
      const r = row as Record<string, unknown>;
      return {
        orderId: String(r.order_id ?? ""),
        amountCents: Number(r.amount_cents ?? 0),
        utm: normalizeUtm(r.utm),
        at: String(r.created_at ?? ""),
      };
    });
  }
  const store = await readStore();
  return store.purchases.map((p) => ({ ...p, utm: normalizeUtm(p.utm) }));
}

export async function countDeliveredFilms(): Promise<number> {
  try {
    if (supabaseEnabled()) {
      const { getSupabase } = await import("./supabase.ts");
      const sb = getSupabase();
      const { count, error } = await sb
        .from("orders")
        .select("*", { count: "exact", head: true })
        .eq("status", "delivered");
      if (error) {
        console.error("[orders] delivered", error.message);
        return 0;
      }
      return count ?? 0;
    }
    const store = await readStore();
    return store.orders.filter((order) => order.status === "delivered").length;
  } catch (error) {
    console.error("[orders] delivered", error);
    return 0;
  }
}

export async function purchaseCount(): Promise<number> {
  if (supabaseEnabled()) {
    const { getSupabase } = await import("./supabase.ts");
    const sb = getSupabase();
    const { count, error } = await sb.from("purchases").select("*", { count: "exact", head: true });
    if (error) failPublic("count", error.message);
    return count ?? 0;
  }
  const store = await readStore();
  return store.purchases.length;
}

export function assertTransition(from: OrderStatus, to: OrderStatus): void {
  const allowed: Record<OrderStatus, OrderStatus[]> = {
    preview: ["pending_payment", "cancelled"],
    pending_payment: ["paid", "preview", "cancelled"],
    paid: ["scenario_ready", "refunded"],
    scenario_ready: ["scenario_approved", "paid", "refunded"],
    scenario_approved: ["rendering", "refunded"],
    rendering: ["qa_pending", "scenario_approved"],
    qa_pending: ["qa_approved", "rendering"],
    qa_approved: ["delivered"],
    delivered: ["refunded"],
    refunded: [],
    cancelled: [],
  };
  if (!allowed[from].includes(to)) {
    throw new Error(`Transition interdite : ${from} → ${to}`);
  }
}

export function canDeliver(order: Order): boolean {
  return order.status === "qa_approved";
}

function toRow(order: Order): Record<string, unknown> {
  return {
    id: order.id,
    status: order.status,
    email: order.email,
    payload: order,
    amount_cents: order.amountCents,
    stripe_session_id: order.stripeSessionId ?? null,
    stripe_payment_intent: order.stripePaymentIntent ?? null,
    utm: order.utm,
    event_id: order.eventId,
    photos_delete_after: order.photosDeleteAfter,
    film_delete_after: order.filmDeleteAfter,
    created_at: order.createdAt,
    updated_at: order.updatedAt,
  };
}

function fromRow(row: Record<string, unknown>): Order {
  const payload = row.payload as Order;
  return {
    ...payload,
    productKind: payload.productKind || "film",
    unsubToken: payload.unsubToken || payload.customerToken,
    voucherCode: payload.voucherCode || payload.customerToken.replaceAll("-", "").slice(0, 12),
    remindersSent: payload.remindersSent || [],
  };
}
