import type { Data, Order } from "./model";
export function catalog(d: Data) {
  const { name, logo, phone, shipping } = d.store;
  return {
    name,
    logo,
    phone,
    shipping,
    products: d.products.map(
      ({ sku, name, variant, stock, price, image, description }) => ({
        sku,
        name,
        variant,
        stock,
        price,
        image,
        description,
      }),
    ),
  };
}
export type Catalog = ReturnType<typeof catalog>;
export type Purchase = {
  name: string;
  phone: string;
  city: string;
  gov: string;
  address: string;
  items: { sku: string; qty: number; price: number }[];
  shipping: number;
  requestId: string;
};
export function place(d: Data, b: Purchase, date: string): Order {
  const clean = (v: string) => {
    if (typeof v !== "string" || v.trim().length < 2 || v.length > 300)
      throw Error();
    return v.trim();
  };
  if (!/^[a-f0-9-]{36}$/.test(clean(b.requestId))) throw Error();
  const previous = d.orders.find((o) => o.requestId === b.requestId);
  if (previous) return previous;
  if (
    !/^01[0125]\d{8}$/.test(clean(b.phone)) ||
    b.shipping !== d.store.shipping ||
    !Array.isArray(b.items) ||
    !b.items.length ||
    b.items.length > 100
  )
    throw Error();
  const seen = new Set();
  const items = b.items.map(({ sku, qty, price }) => {
    const p = d.products.find((x) => x.sku === sku);
    if (
      !p ||
      seen.has(sku) ||
      !Number.isInteger(qty) ||
      qty < 1 ||
      qty > p.stock ||
      price !== p.price
    )
      throw Error();
    seen.add(sku);
    return { ...p, qty };
  });
  return {
    name: clean(b.name),
    phone: b.phone.trim(),
    address: clean(b.address),
    gov: clean(b.gov),
    city: clean(b.city),
    requestId: b.requestId,
    items,
    id:
      "DD-" +
      (1 + Math.max(1000, ...d.orders.map((o) => Number(o.id.slice(3)) || 0))),
    date,
    pack: 0,
    delivery: d.store.shipping,
    ship: d.store.shipping,
    courier: "Bosta",
    method: 0,
    paid: 0,
    sender: "",
    ref: "",
    stage: 1,
    settled: "",
  };
}
