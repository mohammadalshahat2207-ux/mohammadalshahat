import { catalog, place, type Purchase } from "./commerce";
import { db, seed, update, day, total, type Data } from "./model";
export const hosted = () => !!document.querySelector("meta[name=store-mode]");
export async function api(path: string, body?: unknown) {
  const r = await fetch(
    "/api/" + path,
    body
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }
      : { cache: "no-store" },
  );
  if (!r.ok) throw Error(String(r.status));
  return r.json();
}
export async function local() {
  return db.transaction("rw", db.table("desk"), async () => {
    let r = await db.table("desk").get(1);
    if (!r) {
      r = { id: 1, data: seed(), rev: 0 };
      await db.table("desk").put(r);
    }
    return r;
  });
}
export async function readCatalog() {
  return hosted() ? api("catalog") : catalog((await local()).data);
}
export async function checkout(b: Purchase) {
  if (hosted()) return api("order", b);
  return db.transaction("rw", db.table("desk"), async () => {
    const r = await db.table("desk").get(1),
      o = place(r.data, b, day());
    if (!r.data.orders.includes(o))
      await db
        .table("desk")
        .put({ id: 1, data: update(r.data, [o]), rev: (r.rev || 0) + 1 });
    return { id: o.id, total: total(o) };
  });
}
export async function commit(data: Data, rev: number) {
  if (hosted()) return (await api("desk", { data, rev })).rev;
  return db.transaction("rw", db.table("desk"), async () => {
    const r = await db.table("desk").get(1);
    if ((r.rev || 0) !== rev) throw Error();
    await db.table("desk").put({ id: 1, data, rev: rev + 1 });
    return rev + 1;
  });
}
