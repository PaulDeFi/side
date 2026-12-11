export function purchaseEventId(order: { id: string }): string {
  return order.id;
}

export type PixelPurchase = {
  value: number;
  currency: "EUR";
  order_id: string;
  eventID: string;
};

export function pixelPurchase(order: { id: string; amountCents: number }): PixelPurchase {
  return {
    value: order.amountCents / 100,
    currency: "EUR",
    order_id: order.id,
    eventID: purchaseEventId(order),
  };
}

export function pixelInitiateCheckout(order: { id: string; amountCents: number }): PixelPurchase {
  return pixelPurchase(order);
}
