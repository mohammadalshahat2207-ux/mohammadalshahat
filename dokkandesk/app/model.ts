import Dexie from "dexie";
export const stages = [
    "New",
    "Confirmed",
    "Packed",
    "With courier",
    "Delivered",
    "Returned",
    "Refused",
  ],
  arStages = [
    "جديد",
    "مؤكد",
    "مغلف",
    "مع المندوب",
    "تم التسليم",
    "مرتجع",
    "مرفوض",
  ],
  methods = ["COD", "InstaPay", "Vodafone Cash", "Bank transfer"],
  couriers = ["Bosta", "Aramex", "Local Runner"];
export const day = (ago = 0) => {
  let d = new Date();
  d.setDate(d.getDate() - ago);
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
};
export type Product = {
  image?: string;
  description?: string;
  sku: string;
  name: string;
  variant: string;
  cost: number;
  price: number;
  stock: number;
};
export type Order = {
  delivery?: number;
  requestId?: string;
  id: string;
  date: string;
  name: string;
  phone: string;
  gov: string;
  city: string;
  address: string;
  items: (Product & { qty: number })[];
  pack: number;
  ship: number;
  courier: string;
  method: number;
  ref: string;
  sender: string;
  paid: number;
  stage: number;
  settled: string;
};
export const round = (x: number) => Math.round(x * 100) / 100;
export const total = (o: Order) =>
    round((o.delivery || 0) + o.items.reduce((s, p) => s + p.price * p.qty, 0)),
  due = (o: Order) => round(total(o) - o.paid),
  rev = (o: Order) => (o.stage === 4 ? total(o) : 0),
  profit = (o: Order) =>
    round(
      o.stage === 4
        ? total(o) -
            o.items.reduce((s, p) => s + p.qty * p.cost, 0) -
            (o.delivery || 0) -
            o.pack
        : o.stage > 4
          ? -o.pack - o.ship
          : 0,
    );
export function seed() {
  const products: Product[] =
    "Linen shirt|Sand · M,Wide trousers|Black · L,Cotton tee|White · S,Canvas tote|Olive,Denim jacket|Blue · M,Ribbed top|Cream · S,Daily sneakers|White · 42,Crossbody bag|Tan,Oxford shirt|Sky · XL,Joggers|Grey · L,Polo shirt|Navy · M,Cotton tee|Black · M"
      .split(",")
      .map((v, i) => {
        let [name, variant] = v.split("|"),
          price = [
            750, 850, 395, 320, 1450, 460, 1250, 680, 925, 590, 650, 395,
          ][i];
        return {
          sku: "DK-" + (101 + i),
          name,
          variant,
          price,
          cost: Math.floor(price * 0.57),
          stock: [18, 9, 3, 25, 7, 2, 19, 21, 14, 5, 12, 28][i],
        };
      });
  const orders: Order[] = Array.from({ length: 35 }, (_, i) => {
    let [gov, city, address] = [
        "Cairo|Nasr City|12 Abbas El Akkad",
        "Giza|Dokki|24 Tahrir St",
        "Alexandria|Smouha|7 Fawzy Moaz",
        "Qalyubia|Banha|18 Farid Nada",
      ][i % 4].split("|"),
      p = products[i % 12],
      method = [0, 1, 0, 2, 0, 3, 0][i % 7],
      stage = [
        0, 3, 1, 2, 4, 5, 0, 4, 3, 4, 4, 4, 2, 4, 4, 4, 4, 6, 4, 1, 4, 4, 3, 4,
        4, 4, 4, 4, 5, 4, 4, 4, 4, 4, 4,
      ][i];
    return {
      id: "DD-" + (1035 - i),
      date: day(Math.floor(i * 0.4)),
      name:
        ["Nour", "Omar", "Salma", "Karim", "Farah", "Youssef", "Mariam"][
          i % 7
        ] +
        " " +
        ["Hassan", "Adel", "Samir", "Fathy", "Mahmoud"][i % 5],
      phone: "010000000" + (10 + i),
      gov,
      city,
      address,
      items: [{ ...p, qty: 1 }],
      pack: 15,
      ship: 65,
      courier: couriers[i % 3],
      method,
      stage,
      paid: method ? (i % 2 ? p.price : 150) : 0,
      sender: method ? "Demo" : "",
      ref: method ? "TX" + (450 + i) : "",
      settled: stage === 4 && !method && i % 3 === 1 ? "BS-" + i : "",
    };
  });
  return {
    products,
    orders,
    store: {
      name: "Nile Studio",
      logo: "",
      phone: "",
      ipa: "",
      cash: "",
      shipping: 65,
      activation: "",
      expiry: "",
    },
  };
}
export type Data = ReturnType<typeof seed>;
export const db = new Dexie("DokkanDesk");
db.version(1).stores({ desk: "id" });
export function update(d: Data, changes: Order[]) {
  const products: Product[] = d.products.map((p) => ({ ...p })),
    orders = d.orders.slice();
  for (const o of changes) {
    let i = orders.findIndex((a) => a.id === o.id),
      old = orders[i];
    if (old?.settled && JSON.stringify(old) !== JSON.stringify(o))
      throw Error();
    for (const [a, sign] of [
      [old, 1],
      [o, -1],
    ] as const)
      if (a && a.stage > 0 && a.stage < 5)
        for (const item of a.items) {
          const p = products.find((x) => x.sku === item.sku);
          if (!p) throw Error();
          p.stock += item.qty * sign;
        }
    if (i < 0) orders.unshift(o);
    else orders[i] = o;
  }
  if (products.some((p) => p.stock < 0)) throw Error();
  return { ...d, products, orders };
}
export function validate(d: Data) {
  const sample = seed();
  function check(x: unknown, y: unknown): boolean {
    if (Array.isArray(y))
      return Array.isArray(x) && x.every((v) => check(v, y[0]));
    if (y && typeof y === "object")
      return (
        !!x &&
        typeof x === "object" &&
        Object.entries(y).every(([k, v]) => check(Reflect.get(x, k), v))
      );
    return (
      typeof x === typeof y &&
      (typeof x !== "number" || (Number.isFinite(x) && x >= 0))
    );
  }
  let ids = new Set(d.products.map((p) => p.sku));
  return (
    check(d, sample) &&
    d.products.every(
      (p) =>
        Number.isInteger(p.stock) &&
        p.sku.trim() &&
        p.name.trim() &&
        (!p.image || /^https:\/\//.test(p.image)),
    ) &&
    ids.size === d.products.length &&
    new Set(d.orders.map((o) => o.id)).size === d.orders.length &&
    d.orders.every(
      (o) =>
        stages[o.stage] &&
        methods[o.method] &&
        o.items.length &&
        due(o) >= 0 &&
        o.items.every(
          (p) => ids.has(p.sku) && p.qty >= 1 && Number.isInteger(p.qty),
        ),
    )
  );
}
