import { createServer } from "node:http";
import { readFileSync, mkdirSync } from "node:fs";
import { resolve, extname, sep } from "node:path";
import { randomBytes, timingSafeEqual } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { seed, update, validate, total } from "./app/model.ts";
import { catalog, place } from "./app/commerce.ts";
const password = process.env.OWNER_PASSWORD;
if (!password || password.length < 16)
  throw Error("Set OWNER_PASSWORD to at least 16 characters");
const port = Number(process.env.PORT || 3000),
  origin = process.env.STORE_ORIGIN || "http://localhost:" + port;
const secure = origin.startsWith("https://");
if (!secure && !/^http:\/\/localhost:\d+$/.test(origin))
  throw Error("Use an HTTPS origin");
const dir = resolve(process.env.DATA_DIR || "data");
if (dir.startsWith(resolve("out"))) throw Error("Keep data outside out/");
mkdirSync(dir, { recursive: true, mode: 0o700 });
const sql = new DatabaseSync(resolve(dir, "store.sqlite"));
sql.exec(
  "PRAGMA journal_mode=WAL;CREATE TABLE IF NOT EXISTS desk(id INTEGER PRIMARY KEY,rev INTEGER,body TEXT)",
);
const data = seed();
data.orders = [];
if (process.env.SAMPLE_CATALOG !== "yes") data.products = [];
sql
  .prepare("INSERT OR IGNORE INTO desk VALUES(1,1,?)")
  .run(JSON.stringify(data));
const sessions = new Map(),
  attempts = new Map();
setInterval(() => {
  for (const m of [sessions, attempts])
    for (const [k, v] of m) if ((v.until || v) < Date.now()) m.delete(k);
}, 60000).unref();
const html = readFileSync("out/index.html", "utf8").replace(
  "</head>",
  '<meta name="store-mode" content="server"></head>',
);
createServer(async (req, res) => {
  const path = new URL(req.url, "http://localhost").pathname;
  const send = (code, obj) => {
    res.writeHead(code, { "Content-Type": "application/json" });
    res.end(JSON.stringify(obj));
  };
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "no-referrer");
  try {
    if (!path.startsWith("/api/")) {
      if (path === "/" || path === "/index.html") {
        res.setHeader("Content-Type", "text/html; charset=utf-8");
        return res.end(html);
      }
      const file = resolve("out", "." + path);
      if (!file.startsWith(resolve("out/_next/static") + sep))
        return send(404, {});
      const body = readFileSync(file);
      res.setHeader(
        "Content-Type",
        {
          ".js": "text/javascript",
          ".css": "text/css",
          ".woff2": "font/woff2",
        }[extname(path)] || "application/octet-stream",
      );
      return res.end(body);
    }
    const token = req.headers.cookie?.match(/(?:^|; )desk=([a-f0-9]+)/)?.[1];
    const owner = sessions.get(token) > Date.now();
    if (!["/api/catalog", "/api/order", "/api/login"].includes(path) && !owner)
      return send(401, {});
    let b;
    if (req.method === "POST") {
      if (
        req.headers.origin !== origin ||
        req.headers["content-type"] !== "application/json"
      )
        return send(403, {});
      if (!owner) {
        const key =
          path +
          (process.env.TRUST_PROXY === "yes"
            ? req.headers["x-real-ip"]
            : req.socket.remoteAddress);
        let a = attempts.get(key);
        if (!a || a.until < Date.now())
          attempts.set(key, (a = { until: Date.now() + 60000, n: 0 }));
        if (++a.n > 10) return send(429, {});
      }
      const chunks = [];
      let n = 0;
      for await (const chunk of req) {
        n += chunk.length;
        if (n > (owner ? 16000000 : 20000)) return send(413, {});
        chunks.push(chunk);
      }
      b = JSON.parse(Buffer.concat(chunks).toString());
      if (path === "/api/login") {
        const input = Buffer.from(String(b.password));
        if (
          input.length !== Buffer.byteLength(password) ||
          !timingSafeEqual(input, Buffer.from(password))
        )
          return send(401, {});
        const key = randomBytes(32).toString("hex");
        sessions.set(key, Date.now() + 28800000);
        res.setHeader(
          "Set-Cookie",
          "desk=" +
            key +
            "; HttpOnly; SameSite=Strict; Path=/; Max-Age=28800" +
            (secure ? "; Secure" : ""),
        );
        return send(200, {});
      }
      if (path === "/api/logout") {
        sessions.delete(token);
        return send(200, {});
      }
    }
    const row = sql.prepare("SELECT * FROM desk WHERE id=1").get(),
      d = JSON.parse(row.body);
    if (path === "/api/catalog") return send(200, catalog(d));
    if (path === "/api/desk" && !b) return send(200, { rev: row.rev, data: d });
    let next, result;
    if (path === "/api/order" && b) {
      const order = place(
        d,
        b,
        new Intl.DateTimeFormat("sv-SE", { timeZone: "Africa/Cairo" }).format(
          new Date(),
        ),
      );
      result = { id: order.id, total: total(order) };
      if (d.orders.includes(order)) return send(200, result);
      next = update(d, [order]);
    } else if (
      path === "/api/desk" &&
      b &&
      owner &&
      b.rev === row.rev &&
      validate(b.data)
    ) {
      next = b.data;
      result = { rev: row.rev + 1 };
    } else return send(409, {});
    if (
      !sql
        .prepare("UPDATE desk SET rev=rev+1,body=? WHERE id=1 AND rev=?")
        .run(JSON.stringify(next), row.rev).changes
    )
      return send(409, {});
    send(200, result);
  } catch {
    send(400, {});
  }
}).listen(port, process.env.HOST || "127.0.0.1", () =>
  console.log("Store ready at " + origin),
);
