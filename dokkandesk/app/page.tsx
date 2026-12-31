"use client";
import Shop from "./shop";
import { hosted, local, commit, api } from "./access";
import { useState, useEffect, useRef } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";
import {
  Plus,
  ArrowRight,
  Printer,
  MessageCircle,
  Download,
  CalendarDays,
  Settings,
  Search,
  ChevronRight,
} from "lucide-react";
import QR from "qrcode";
import {
  Data,
  Order,
  Product,
  db,
  seed,
  validate,
  day,
  stages,
  arStages,
  couriers,
  methods,
  total,
  due,
  profit,
  rev,
  update,
  round,
} from "./model";

function download(name: string, body: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([body]));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
const money = (n: number) =>
  round(n).toLocaleString("en-US", { maximumFractionDigits: 2 });
const sum = (list: Order[], f: (o: Order) => number) =>
  list.reduce((a, o) => a + f(o), 0);
const rate = (list: Order[]) =>
  Math.round(
    (100 * list.filter((o) => o.stage >= 5).length) /
      (list.filter((o) => o.stage >= 4).length || 1),
  );
type FieldProps = {
  label: string;
  value: string | number;
  set: (v: string) => void;
  optional?: boolean;
};
function Field({ label, value, set, optional }: FieldProps) {
  return (
    <label>
      {label}
      <input
        required={!optional}
        type={typeof value === "number" ? "number" : "text"}
        min="0"
        step=".01"
        value={value}
        onChange={(e) => set(e.target.value)}
      />
    </label>
  );
}
export default function Page() {
  const revision = useRef(0);
  const [mode, setMode] = useState("loading");
  const [original, orig] = useState("");
  const [d, save] = useState<Data>(),
    [ar, lang] = useState(false),
    [page, nav] = useState(0),
    [days, period] = useState(14),
    [q, search] = useState(""),
    [filter, status] = useState(-1),
    [carrier, pick] = useState(""),
    [board, toggle] = useState(false),
    [ids, select] = useState<string[]>([]),
    [order, edit] = useState<Order>(),
    [product, stock] = useState<Product>(),
    [config, settings] = useState<Data["store"]>(),
    [message, chat] = useState<Order>(),
    [prints, labels] = useState<Order[]>([]),
    [codes, qr] = useState<string[]>([]),
    [a4, sheet] = useState(false),
    [invoice, bill] = useState(false),
    [error, fail] = useState(false);
  useEffect(() => {
    Promise.resolve().then(async () => {
      lang(localStorage.lang === "ar");
      const owner = new URLSearchParams(location.search).has("desk");
      if (
        !hosted() &&
        process.env.NODE_ENV === "production" &&
        "serviceWorker" in navigator
      )
        navigator.serviceWorker.register("./sw.js").catch(console.warn);
      if (!owner) {
        setMode("shop");
        return;
      }
      try {
        const r = await (hosted() ? api("desk") : local());
        revision.current = r.rev || 0;
        save(r.data);
        setMode("desk");
      } catch {
        if (hosted()) setMode("login");
        else fail(true);
      }
    });
  }, []);
  useEffect(() => {
    document.documentElement.lang = ar ? "ar" : "en";
    document.documentElement.dir = ar ? "rtl" : "ltr";
  }, [ar]);
  const t = (en: string, arabic: string) => (ar ? arabic : en);
  if (mode === "shop") return <Shop ar={ar} lang={lang} />;
  if (mode === "login")
    return (
      <main>
        <section className="login">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                await api("login", {
                  password: new FormData(e.currentTarget).get("password"),
                });
                location.reload();
              } catch {
                fail(true);
              }
            }}
          >
            <h2>{t("Store owner", "صاحب المتجر")}</h2>
            <label>
              {t("Password", "كلمة المرور")}
              <input name="password" type="password" required />
            </label>
            <button className="primary">{t("Sign in", "دخول")}</button>
            {error && <p>{t("Sign-in failed", "تعذر الدخول")}</p>}
            <a href="./">{t("Shop", "المتجر")}</a>
          </form>
        </section>
      </main>
    );
  if (!d)
    return (
      <main>
        {error ? t("Storage unavailable", "التخزين غير متاح") : "DokkanDesk …"}
      </main>
    );
  const { orders, products, store } = d,
    st = ar ? arStages : stages,
    pay = ar
      ? ["عند الاستلام", "إنستاباي", "فودافون كاش", "تحويل بنكي"]
      : methods;
  const titles = ar
    ? ["نظرة عامة", "الطلبات", "المخزون", "تحصيل الشحن", "الإعدادات"]
    : ["Overview", "Orders", "Inventory", "Courier COD", "Settings"];
  const write = async (data: Data) => {
    try {
      if (!validate(data)) throw Error();
      revision.current = await commit(data, revision.current);
      save(data);
      return true;
    } catch {
      alert(
        t(
          "Could not save. Check data or reload to get the latest orders.",
          "تعذر الحفظ. راجع البيانات أو أعد التحميل لرؤية أحدث الطلبات",
        ),
      );
      return false;
    }
  };
  const apply = async (changes: Order[]) => {
    try {
      if (await write(update(d, changes))) {
        edit(undefined);
        select([]);
        return true;
      }
    } catch {
      alert(
        t(
          "Insufficient stock or settled order locked",
          "المخزون غير كاف أو الطلب تمت تسويته",
        ),
      );
    }
  };
  function go(i: number) {
    nav(i);
    search("");
    status(-1);
    pick("");
    select([]);
    settings(i === 4 ? store : undefined);
    window.scrollTo(0, 0);
  }
  const selected = orders.filter((o) => ids.includes(o.id)),
    match = (s: string) => s.toLowerCase().includes(q.trim().toLowerCase());
  const filtered = orders.filter(
    (o) =>
      (!carrier || carrier === o.courier) &&
      match(
        [
          o.id,
          o.name,
          o.gov,
          o.city,
          o.phone,
          o.ref,
          o.settled,
          ...o.items.map((p) => p.sku),
        ].join(" "),
      ),
  );
  const list =
    page === 3
      ? filtered.filter((o) => o.stage === 4 && due(o) > 0)
      : filtered.filter((o) => filter === -1 || o.stage === filter);
  const current = orders.filter((o) => o.date >= day(days - 1)),
    pending = (o: Order) => (o.stage === 4 && !o.settled ? due(o) : 0);
  const dates = Array.from({ length: days }, (_, i) => {
    const date = day(days - i - 1),
      a = current.filter((o) => o.date === date);
    return {
      date: date.slice(5).split("-").reverse().join("/"),
      revenue: round(sum(a, rev)),
      profit: round(sum(a, profit)),
    };
  });
  const startPrint = async (a: Order[]) => {
    qr(await Promise.all(a.map((o) => QR.toDataURL(o.id, { width: 240 }))));
    labels(a);
  };
  const newItem = (p: Product) => ({ ...p, qty: 1 });
  const newOrder = () => {
    if (!products.length) {
      go(2);
      alert(t("Add a product first", "أضف منتجاً أولاً"));
      return;
    }
    edit({
      id:
        "DD-" +
        (1 + Math.max(1000, ...orders.map((o) => Number(o.id.slice(3)) || 0))),
      date: day(),
      name: "",
      phone: "",
      gov: "",
      city: "",
      address: "",
      items: [newItem(products[0])],
      pack: 15,
      ship: store.shipping,
      courier: couriers[0],
      method: 0,
      paid: 0,
      sender: "",
      ref: "",
      stage: 0,
      settled: "",
    });
  };
  const csv = () =>
    download(
      "Dokkan-" + day() + ".csv",
      "\uFEFF" +
        [
          [
            "ID",
            "Date",
            "Name",
            "Phone",
            "Governorate",
            "City",
            "Address",
            "Items",
            "Courier",
            "Stage",
            "Total",
            "Payment",
            "Prepaid",
            "Reference",
            "Sender",
            "Expected COD",
            "Settled",
            "Pending",
            "Settlement ref",
            "Net profit",
          ],
          ...list.map((o) => [
            o.id,
            o.date,
            o.name,
            o.phone,
            o.gov,
            o.city,
            o.address,
            o.items.map((p) => p.sku + " x" + p.qty).join(", "),
            o.courier,
            st[o.stage],
            total(o),
            pay[o.method],
            o.paid,
            o.ref,
            o.sender,
            due(o),
            o.settled ? due(o) : 0,
            pending(o),
            o.settled,
            profit(o),
          ]),
        ]
          .map((row) =>
            row
              .map(
                (x) =>
                  '"' +
                  (typeof x === "string" && /^\s*[=+@-]/.test(x) ? "'" : "") +
                  String(x).replaceAll('"', '""') +
                  '"',
              )
              .join(","),
          )
          .join("\r\n"),
    );
  const stageSelect = (o: Order) => (
    <select
      aria-label={o.id}
      disabled={!!o.settled}
      className={"tag s" + o.stage}
      value={o.stage}
      onChange={(e) => apply([{ ...o, stage: +e.target.value }])}
    >
      {st.map((s, i) => (
        <option key={s} value={i}>
          {s}
        </option>
      ))}
    </select>
  );
  const actions = (o: Order) => (
    <div className="row">
      <button title={t("Print", "طباعة")} onClick={() => startPrint([o])}>
        <Printer />
      </button>
      <button title={t("WhatsApp", "واتساب")} onClick={() => chat(o)}>
        <MessageCircle />
      </button>
    </div>
  );
  const payment = (o: Order) =>
    !due(o) || o.settled
      ? t("Paid", "مدفوع")
      : o.paid
        ? t("Deposit paid", "عربون")
        : t("Unpaid", "لم يدفع");
  const cod = page === 3,
    home = page === 0,
    egp = t("EGP", "ج.م"),
    net = t("True net profit", "صافي الربح"),
    sales = t("Revenue", "الإيرادات"),
    returns = t("Return rate", "نسبة المرتجعات");
  const metrics = (pairs: [string, string, string?][]) => (
    <section className="metrics">
      {pairs.map(([name, value, color]) => (
        <div key={name}>
          {name}
          <strong className={color}>
            {value} {!value.includes("%") && <small>{egp}</small>}
          </strong>
        </div>
      ))}
    </section>
  );
  const orderTable = (rows: Order[]) => (
    <div className="scroll">
      <table>
        <thead>
          <tr>
            {!home && !cod && (
              <th>
                <input
                  type="checkbox"
                  checked={
                    !!rows.length && rows.every((o) => ids.includes(o.id))
                  }
                  onChange={(e) =>
                    select(e.target.checked ? rows.map((o) => o.id) : [])
                  }
                />
              </th>
            )}
            {[
              t("Order", "الطلب"),
              t("Customer", "العميل"),
              t("Governorate", "المحافظة"),
              t("Courier", "شركة الشحن"),
              ...(cod
                ? [t("Expected", "متوقع"), t("Settlement", "تسوية")]
                : [
                    t("Status", "الحالة"),
                    t("Payment", "الدفع"),
                    t("Total", "الإجمالي"),
                  ]),
              ...(!home && !cod ? [net] : []),
              "",
            ].map((s) => (
              <th key={s}>{s}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((o) => (
            <tr key={o.id}>
              {!home && !cod && (
                <td>
                  <input
                    type="checkbox"
                    checked={ids.includes(o.id)}
                    onChange={(e) =>
                      select(
                        e.target.checked
                          ? [...ids, o.id]
                          : ids.filter((id) => id !== o.id),
                      )
                    }
                  />
                </td>
              )}
              <td>
                <button className="link" onClick={() => edit(o)}>
                  {o.id}
                </button>
                <small>{o.date}</small>
              </td>
              <td>
                <b>{o.name}</b>
                <small dir="ltr">{o.phone}</small>
              </td>
              <td>{o.gov}</td>
              <td>{o.courier}</td>
              {cod ? (
                <>
                  <td>{money(due(o))}</td>
                  <td>
                    {o.settled ? (
                      <b className="green">✓ {o.settled}</b>
                    ) : (
                      <button
                        onClick={() => {
                          const ref = prompt(
                            t("Settlement reference", "مرجع التسوية"),
                          )?.trim();
                          if (ref) apply([{ ...o, settled: ref }]);
                        }}
                      >
                        {t("Mark settled", "تسجيل التحصيل")}
                      </button>
                    )}
                  </td>
                </>
              ) : (
                <>
                  <td>{stageSelect(o)}</td>
                  <td
                    className={
                      !due(o) || o.settled ? "green" : o.paid ? "amber" : ""
                    }
                  >
                    {payment(o)}
                    <small>{pay[o.method]}</small>
                  </td>
                  <td>
                    <b>{money(total(o))}</b> {egp}
                  </td>
                  {!home && <td>{money(profit(o))}</td>}
                </>
              )}
              <td>{actions(o)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {!rows.length && <p>{t("No matching orders", "لا يوجد طلبات مطابقة")}</p>}
    </div>
  );
  const close = () => {
    edit(undefined);
    stock(undefined);
    chat(undefined);
    labels([]);
  };
  const modal = (title: string, content: React.ReactNode) => (
    <div className="veil">
      <section role="dialog">
        <header>
          <h2>{title}</h2>
          <button onClick={close}>×</button>
        </header>
        {content}
      </section>
    </div>
  );
  const saveText = t("Save changes", "حفظ التعديلات");
  return (
    <>
      <div className="desk">
        <nav>
          <div className="wrap">
            <b className="brand">
              <svg width="32" height="32" viewBox="0 0 32 32">
                <path
                  fill="#58d9b2"
                  d="M3 3h14a13 13 0 0 1 0 26H3v-7h14a6 6 0 0 0 0-12H3zM3 13h14v6H3z"
                />
              </svg>
              {t("DokkanDesk", "دكان ديسك")}
            </b>
            <div className="tabs">
              {titles.map((s, i) => (
                <button
                  key={s}
                  className={i === page ? "active" : ""}
                  onClick={() => go(i)}
                >
                  {i === 4 && <Settings />}
                  {s}
                </button>
              ))}
            </div>
            <button
              onClick={() => {
                localStorage.lang = ar ? "en" : "ar";
                lang(!ar);
              }}
            >
              {t("العربية", "English")}
            </button>
            <span className="store">
              {store.logo ? (
                <img src={store.logo} alt="" />
              ) : (
                store.name.slice(0, 1)
              )}{" "}
            </span>
            <a style={{ background: "none", color: "white" }} href="./">
              {t("Shop", "المتجر")}
            </a>
            {hosted() && (
              <button
                onClick={async () => {
                  await api("logout", {});
                  location.replace("./");
                }}
              >
                {t("Exit", "خروج")}
              </button>
            )}
          </div>
        </nav>
        <main>
          <div className="desknotice">
            {hosted()
              ? t("Live store", "المتجر الفعلي")
              : t("Demo · This browser only", "تجريبي · هذا المتصفح فقط")}
            <button onClick={() => location.reload()}>
              {t("Refresh orders", "تحديث الطلبات")}
            </button>
          </div>
          <header>
            <h1>
              {home
                ? t("Store overview", "نظرة عامة على المتجر")
                : titles[page]}
            </h1>
            <div className="row">
              {home && (
                <label className="row date">
                  <CalendarDays />
                  <select
                    value={days}
                    onChange={(e) => period(+e.target.value)}
                  >
                    {[7, 14, 30, 90].map((n) => (
                      <option key={n} value={n}>
                        {t("Last " + n + " days", "آخر " + n + " يوم")}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              {page < 2 && (
                <button className="primary" onClick={newOrder}>
                  <Plus />
                  {t("New order", "طلب جديد")}
                </button>
              )}
            </div>
          </header>
          {home && (
            <>
              {metrics([
                [
                  t("Total revenue", "إجمالي الإيرادات"),
                  money(sum(current, rev)),
                ],
                [net, money(sum(current, profit)), "green"],
                [returns, rate(current) + "%"],
                [
                  t("Unsettled COD", "تحصيل معلق"),
                  money(sum(orders, pending)),
                  "amber",
                ],
              ])}
              <div className="charts">
                <section>
                  <header>
                    <h2>{t("Sales performance", "أداء المبيعات")}</h2>
                    <div className="legend">
                      <i />
                      {sales}
                      <i />
                      {net}
                    </div>
                  </header>
                  <div dir="ltr" className="plot">
                    <ResponsiveContainer width="100%" height={228} minWidth={0}>
                      <LineChart
                        data={dates}
                        margin={{ top: 12, right: 24, bottom: 4, left: 0 }}
                      >
                        <CartesianGrid
                          vertical={false}
                          stroke="#e1e6ee"
                          strokeDasharray="4 4"
                        />
                        <XAxis
                          dataKey="date"
                          tickMargin={9}
                          minTickGap={18}
                          axisLine={false}
                          tickLine={false}
                        />
                        <YAxis width={54} axisLine={false} tickLine={false} />
                        <Tooltip />
                        <Line
                          type="linear"
                          name={sales}
                          dataKey="revenue"
                          stroke="#205adc"
                          strokeWidth={3}
                          dot={false}
                          isAnimationActive={false}
                        />
                        <Line
                          name={net}
                          dataKey="profit"
                          stroke="#008864"
                          strokeWidth={2.5}
                          dot={false}
                          isAnimationActive={false}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </section>
                <section>
                  <header>
                    <h2>
                      {t("Returns by governorate", "المرتجعات حسب المحافظة")}
                    </h2>
                  </header>
                  <div className="bars">
                    {Array.from(new Set(current.map((o) => o.gov))).map((g) => {
                      const a = current.filter((o) => o.gov === g),
                        r = rate(a);
                      return (
                        <div key={g}>
                          <div className="flex justify-between">
                            <b>{g}</b>
                            <b>{r}%</b>
                          </div>
                          <div className="track">
                            <div style={{ width: r + "%" }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              </div>
              <section>
                <header>
                  <h2>{t("Recent orders", "أحدث الطلبات")}</h2>
                  <button className="link" onClick={() => go(1)}>
                    {t("View all orders", "كل الطلبات")}
                    <ArrowRight />
                  </button>
                </header>
                {orderTable(orders.slice(0, 6))}
              </section>
            </>
          )}
          {(page === 1 || cod) && (
            <>
              <div className="tools row">
                <label className="row">
                  <Search />
                  <input
                    placeholder={t("Search orders…", "بحث في الطلبات")}
                    value={q}
                    onChange={(e) => {
                      search(e.target.value);
                      select([]);
                    }}
                  />
                </label>
                <select
                  value={carrier}
                  onChange={(e) => {
                    pick(e.target.value);
                    select([]);
                  }}
                >
                  <option value="">
                    {t("All couriers", "كل شركات الشحن")}
                  </option>
                  {Array.from(new Set(orders.map((o) => o.courier))).map(
                    (s) => (
                      <option key={s}>{s}</option>
                    ),
                  )}
                </select>
                {!cod && (
                  <>
                    <select
                      value={filter}
                      onChange={(e) => {
                        status(+e.target.value);
                        select([]);
                      }}
                    >
                      <option value={-1}>
                        {t("All stages", "كل المراحل")}
                      </option>
                      {st.map((s, i) => (
                        <option key={s} value={i}>
                          {s}
                        </option>
                      ))}
                    </select>
                    <button onClick={() => toggle(!board)}>
                      {board ? t("Table", "جدول") : t("Board", "لوحة")}
                    </button>
                  </>
                )}
                <button onClick={csv}>
                  <Download />
                  CSV
                </button>
              </div>
              {cod &&
                metrics([
                  [t("Expected COD", "التحصيل المتوقع"), money(sum(list, due))],
                  [
                    t("Settled", "تم التحصيل"),
                    money(sum(list, due) - sum(list, pending)),
                    "green",
                  ],
                  [
                    t("Pending payout", "معلق"),
                    money(sum(list, pending)),
                    "amber",
                  ],
                ])}
              {!!selected.length && (
                <div className="row tools">
                  {selected.length}
                  <button onClick={() => startPrint(selected)}>
                    <Printer />
                    {t("Print", "طباعة")}
                  </button>
                  <select
                    value=""
                    onChange={(e) =>
                      apply(
                        selected.map((o) => ({ ...o, stage: +e.target.value })),
                      )
                    }
                  >
                    <option disabled value="">
                      {t("Move to…", "نقل إلى")}
                    </option>
                    {st.map((s, i) => (
                      <option key={s} value={i}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              )}
              {board && !cod ? (
                <div className="board">
                  {st.map((s, i) => (
                    <div key={s}>
                      <h2>{s}</h2>
                      {list
                        .filter((o) => o.stage === i)
                        .map((o) => (
                          <section key={o.id}>
                            <button className="link" onClick={() => edit(o)}>
                              {o.id}
                            </button>
                            <p>
                              {o.name} · {o.gov}
                            </p>
                            <b>
                              {money(total(o))} {egp}
                            </b>
                            {stageSelect(o)}
                            {actions(o)}
                          </section>
                        ))}
                    </div>
                  ))}
                </div>
              ) : (
                <section>{orderTable(list)}</section>
              )}
            </>
          )}
          {page === 2 && (
            <>
              <div className="row tools">
                <input
                  placeholder={t("Search inventory", "بحث في المخزون")}
                  value={q}
                  onChange={(e) => search(e.target.value)}
                />
                <button
                  className="primary"
                  onClick={() => {
                    orig("");
                    stock({
                      name: "",
                      sku: "",
                      variant: "",
                      price: 0,
                      cost: 0,
                      stock: 0,
                    });
                  }}
                >
                  <Plus />
                  {t("Add product", "إضافة منتج")}
                </button>
              </div>
              <section className="scroll">
                <table>
                  <thead>
                    <tr>
                      {[
                        "SKU",
                        t("Product", "المنتج"),
                        t("Variant", "المقاس واللون"),
                        t("Stock", "المخزون"),
                        t("Cost", "التكلفة"),
                        t("Retail", "البيع"),
                        "",
                      ].map((s) => (
                        <th key={s}>{s}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {products
                      .filter((p) => match(p.sku + p.name + p.variant))
                      .map((p) => (
                        <tr key={p.sku}>
                          <td>{p.sku}</td>
                          <td>{p.name}</td>
                          <td>{p.variant}</td>
                          <td>
                            {p.stock <= 5 ? (
                              <b className="tag s5">
                                {p.stock} · {t("Low", "قليل")}
                              </b>
                            ) : (
                              p.stock
                            )}
                          </td>
                          <td>{p.cost}</td>
                          <td>{p.price}</td>
                          <td>
                            <button
                              onClick={() => {
                                orig(p.sku);
                                stock(p);
                              }}
                            >
                              {t("Edit", "تعديل")}
                              <ChevronRight />
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </section>
            </>
          )}

          {config && page === 4 && (
            <>
              <section>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (await write({ ...d, store: config }))
                      alert(t("Saved", "تم الحفظ"));
                  }}
                >
                  <h2>{t("Store branding", "هوية المتجر")}</h2>
                  <div className="fields">
                    {(
                      ["name", "phone", "ipa", "cash", "shipping"] as const
                    ).map((k, i) => (
                      <Field
                        key={k}
                        label={
                          (ar
                            ? [
                                "اسم المتجر",
                                "واتساب",
                                "عنوان إنستاباي",
                                "فودافون كاش",
                                "الشحن الافتراضي",
                              ]
                            : [
                                "Store name",
                                "WhatsApp",
                                "InstaPay IPA",
                                "Vodafone Cash",
                                "Default shipping",
                              ])[i]
                        }
                        optional={i > 0 && i < 4}
                        value={config[k]}
                        set={(v) =>
                          settings({ ...config, [k]: i === 4 ? +v : v })
                        }
                      />
                    ))}
                    <label>
                      {t("Store logo", "شعار المتجر")}
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) {
                            const r = new FileReader();
                            r.onload = () =>
                              settings({ ...config, logo: String(r.result) });
                            r.readAsDataURL(f);
                          }
                        }}
                      />
                    </label>
                  </div>
                  <h2>
                    {t("Billing & license", "الفوترة والترخيص")} ·{" "}
                    {!store.activation
                      ? t("Trial", "تجريبي")
                      : store.expiry && store.expiry < day()
                        ? t("Renewal due", "مطلوب التجديد")
                        : t("Active", "نشط")}
                  </h2>
                  <p>
                    {t(
                      "Enter the payment reference after manual verification. Leave expiry blank for lifetime access.",
                      "أدخل مرجع الدفع بعد التحقق اليدوي. اترك التاريخ فارغاً للترخيص الدائم.",
                    )}
                  </p>
                  <div className="fields">
                    <Field
                      optional
                      label={t("Activation reference", "مرجع التفعيل")}
                      value={config.activation}
                      set={(v) => settings({ ...config, activation: v })}
                    />
                    <label>
                      {t("Valid through", "صالح حتى")}
                      <input
                        type="date"
                        value={config.expiry}
                        onChange={(e) =>
                          settings({ ...config, expiry: e.target.value })
                        }
                      />
                    </label>
                  </div>
                  <button className="primary">{saveText}</button>
                </form>
              </section>
              <section className="tools row">
                <button
                  onClick={() =>
                    download("DokkanDesk-" + day() + ".json", JSON.stringify(d))
                  }
                >
                  {t("Backup JSON", "نسخة احتياطية")}
                </button>
                <label>
                  {t("Restore JSON", "استرجاع نسخة")}
                  <input
                    type="file"
                    accept=".json"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (
                        f &&
                        confirm(
                          t(
                            "Replace all local records?",
                            "استبدال كل البيانات؟",
                          ),
                        )
                      )
                        try {
                          const a = JSON.parse(await f.text());
                          if (await write(a)) settings(a.store);
                        } catch {
                          alert(t("Invalid backup", "نسخة غير صالحة"));
                        }
                    }}
                  />
                </label>
                {!hosted() && (
                  <button
                    onClick={async () => {
                      if (
                        confirm(
                          t(
                            "Replace all records with demo data?",
                            "استبدال البيانات ببيانات تجريبية؟",
                          ),
                        )
                      ) {
                        const a = seed();
                        if (await write(a)) settings(a.store);
                      }
                    }}
                  >
                    {t("Reset demo data", "إعادة البيانات التجريبية")}
                  </button>
                )}
              </section>
            </>
          )}
        </main>
        <footer>CREATED BY ENG. MOHHAMAD ALSHAHAT (2026)</footer>
      </div>
      {product &&
        modal(
          t("Product", "منتج"),
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (
                !Number.isInteger(product.stock) ||
                (!products.includes(product) &&
                  products.some((p) => p.sku === product.sku) &&
                  !products.some(
                    (p) => p.sku === product.sku && product.sku === original,
                  ))
              )
                return alert(t("Check SKU and quantity", "راجع الكود والكمية"));
              if (
                await write({
                  ...d,
                  products: original
                    ? products.map((p) => (p.sku === original ? product : p))
                    : [product, ...products],
                })
              )
                close();
            }}
          >
            <div className="fields">
              {(
                ["sku", "name", "variant", "stock", "cost", "price"] as const
              ).map((k, i) =>
                i === 0 && original ? (
                  <b key={k}>{original}</b>
                ) : (
                  <Field
                    key={k}
                    label={
                      (ar
                        ? [
                            "الكود",
                            "الاسم",
                            "النوع",
                            "الكمية",
                            "التكلفة",
                            "السعر",
                          ]
                        : [
                            "SKU",
                            "Name",
                            "Variant",
                            "Quantity",
                            "Cost",
                            "Price",
                          ])[i]
                    }
                    value={product[k]}
                    set={(v) => stock({ ...product, [k]: i >= 3 ? +v : v })}
                  />
                ),
              )}
              <Field
                optional
                label={t("Product photo URL (HTTPS)", "رابط صورة المنتج")}
                value={product.image || ""}
                set={(image) => stock({ ...product, image })}
              />
              <Field
                optional
                label={t("Description", "الوصف")}
                value={product.description || ""}
                set={(description) => stock({ ...product, description })}
              />
            </div>
            <button className="primary">{saveText}</button>
          </form>,
        )}
      {order &&
        modal(
          order.id,
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (
                order.items.some(
                  (p) => !Number.isInteger(p.qty) || p.qty < 1,
                ) ||
                due(order) < 0 ||
                !/^01[0125]\d{8}$/.test(
                  order.phone.replace(/^\+?20/, "0").replace(/\s/g, ""),
                )
              )
                return alert(
                  t(
                    "Check phone, quantities and deposit",
                    "راجع الهاتف والكمية والعربون",
                  ),
                );
              apply([order]);
            }}
          >
            <fieldset disabled={!!order.settled}>
              <div className="fields">
                {(
                  [
                    "name",
                    "phone",
                    "gov",
                    "city",
                    "address",
                    "courier",
                  ] as const
                ).map((k, i) => (
                  <label key={k}>
                    {
                      (ar
                        ? [
                            "الاسم",
                            "الهاتف",
                            "المحافظة",
                            "المدينة",
                            "العنوان",
                            "شركة الشحن",
                          ]
                        : [
                            "Customer name",
                            "Phone",
                            "Governorate",
                            "City",
                            "Address",
                            "Courier",
                          ])[i]
                    }
                    <input
                      required
                      list={i === 5 ? "carriers" : i === 2 ? "govs" : undefined}
                      value={order[k]}
                      onChange={(e) => edit({ ...order, [k]: e.target.value })}
                    />
                  </label>
                ))}
              </div>
              <datalist id="carriers">
                {couriers.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </datalist>
              <datalist id="govs">
                {Array.from(new Set(orders.map((o) => o.gov))).map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </datalist>
              {order.items.map((p, i) => {
                const change = (a: typeof p) =>
                  edit({
                    ...order,
                    items: order.items.map((v, j) => (j === i ? a : v)),
                  });
                return (
                  <div className="item" key={i}>
                    <label>
                      {t("Product", "المنتج")}
                      <select
                        value={p.sku}
                        onChange={(e) =>
                          change(
                            newItem(
                              products.find((x) => x.sku === e.target.value)!,
                            ),
                          )
                        }
                      >
                        {products.map((x) => (
                          <option key={x.sku} value={x.sku}>
                            {x.sku} · {x.name} · {x.variant} ({x.stock})
                          </option>
                        ))}
                      </select>
                    </label>
                    {(["qty", "cost", "price"] as const).map((k, j) => (
                      <Field
                        key={k}
                        label={
                          (ar
                            ? ["الكمية", "تكلفة", "سعر"]
                            : ["Qty", "Cost", "Price"])[j]
                        }
                        value={p[k]}
                        set={(v) => change({ ...p, [k]: +v })}
                      />
                    ))}
                    <button
                      type="button"
                      disabled={order.items.length === 1}
                      onClick={() =>
                        edit({
                          ...order,
                          items: order.items.filter((_, j) => i !== j),
                        })
                      }
                    >
                      ×
                    </button>
                  </div>
                );
              })}
              <button
                type="button"
                onClick={() =>
                  edit({
                    ...order,
                    items: [...order.items, newItem(products[0])],
                  })
                }
              >
                + {t("Add item", "أضف منتج")}
              </button>
              <div className="fields">
                {(["pack", "ship"] as const).map((k, i) => (
                  <Field
                    key={k}
                    label={
                      i
                        ? t("Return shipping", "تكلفة شحن المرتجع")
                        : t("Packaging", "التغليف")
                    }
                    value={order[k]}
                    set={(v) => edit({ ...order, [k]: +v })}
                  />
                ))}
                <label>
                  {t("Status", "الحالة")}
                  <select
                    value={order.stage}
                    onChange={(e) => edit({ ...order, stage: +e.target.value })}
                  >
                    {st.map((v, i) => (
                      <option key={v} value={i}>
                        {v}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  {t("Payment", "الدفع")}
                  <select
                    value={order.method}
                    onChange={(e) =>
                      edit({
                        ...order,
                        method: +e.target.value,
                        paid: 0,
                        ref: "",
                        sender: "",
                      })
                    }
                  >
                    {pay.map((v, i) => (
                      <option key={v} value={i}>
                        {v}
                      </option>
                    ))}
                  </select>
                </label>
                {!!order.method &&
                  (["sender", "ref", "paid"] as const).map((k, i) => (
                    <Field
                      optional={!order.paid}
                      key={k}
                      label={
                        (ar
                          ? ["المرسل", "مرجع التحويل", "المدفوع"]
                          : ["Sender", "Reference", "Amount paid"])[i]
                      }
                      value={order[k]}
                      set={(v) => edit({ ...order, [k]: i === 2 ? +v : v })}
                    />
                  ))}
              </div>
              <p>
                {order.requestId && (
                  <b>
                    {t("Web order · Delivery", "طلب المتجر · التوصيل")}{" "}
                    {order.delivery} {egp} ·{" "}
                  </b>
                )}
                {payment(order)} · {t("Total", "الإجمالي")}{" "}
                {money(total(order))} · {t("COD", "التحصيل")}{" "}
                {money(due(order))} {egp}
              </p>
              {!order.settled && (
                <button className="primary">{saveText}</button>
              )}
            </fieldset>
          </form>,
        )}
      {message &&
        modal(
          t("WhatsApp messages", "رسائل واتساب"),
          <div className="messages">
            {(ar
              ? [
                  "تأكيد الطلب",
                  "خرج للتوصيل",
                  "طلب دفع إنستاباي",
                  "تأكيد العنوان",
                ]
              : [
                  "Confirm order",
                  "Out for delivery",
                  "Request InstaPay payment",
                  "Reconfirm address",
                ]
            ).map((s, i) => {
              const m = message,
                amount = money(due(m)) + " " + egp,
                body =
                  (ar
                    ? [
                        "بنأكد طلبك بقيمة " + money(total(m)) + " ج.م. مناسب؟",
                        "طلبك خرج للتوصيل مع " + m.courier,
                        "ممكن تحول " +
                          amount +
                          " على إنستاباي " +
                          store.ipa +
                          " وتبعت رقم العملية؟",
                        "ممكن تأكد عنوانك؟ ",
                      ]
                    : [
                        "Please confirm your order for EGP " +
                          money(total(m)) +
                          ".",
                        "Your order is out for delivery with " + m.courier,
                        "Please transfer " +
                          amount +
                          " to " +
                          store.ipa +
                          " on InstaPay and share the reference.",
                        "Please confirm your address. ",
                      ])[i] +
                  (i === 3 ? [m.gov, m.city, m.address].join(", ") : "");
              return i === 2 && (!store.ipa || !due(m) || m.settled) ? (
                <p key={s}>
                  {s} ·{" "}
                  {t(
                    "Requires an IPA in Settings and an open balance",
                    "يتطلب عنوان إنستاباي ورصيد مستحق",
                  )}
                </p>
              ) : (
                <a
                  key={s}
                  target="_blank"
                  rel="noopener noreferrer"
                  href={
                    "https://wa.me/20" +
                    m.phone.replace(/\D/g, "").replace(/^(20|0)/, "") +
                    "?text=" +
                    encodeURIComponent(
                      store.name + " · " + m.id + " · " + m.name + "\n" + body,
                    )
                  }
                >
                  {s} ↗
                </a>
              );
            })}
          </div>,
        )}
      {!!prints.length && (
        <div className="preview">
          <style>
            {"@page{size:" + (a4 ? "A4" : "100mm 150mm") + ";margin:0}"}
          </style>
          <div className="row tools">
            <button onClick={close}>×</button>
            <button onClick={() => sheet(!a4)}>
              {a4 ? "A4 × 4" : "100 × 150 mm"} ⇄
            </button>
            <button onClick={() => bill(!invoice)}>
              {invoice ? t("Invoice", "فاتورة") : t("Label", "بوليصة")} ⇄
            </button>
            <button className="primary" onClick={() => window.print()}>
              {t("Print", "طباعة")}
            </button>
          </div>
          <div className={a4 ? "paper four" : "paper"}>
            {prints.map((o, i) => (
              <article key={o.id}>
                <img alt="QR" src={codes[i]} />
                <b>
                  {store.name} · {store.phone}
                </b>
                <h2>
                  {invoice ? t("Invoice", "فاتورة") : o.courier} · {o.id}
                </h2>
                {o.date}
                <h2>{o.name}</h2>
                <b dir="ltr">{o.phone}</b>
                <p>
                  {o.gov} · {o.city}
                  <br />
                  {o.address}
                </p>
                {o.requestId && (
                  <p>
                    {t("Delivery", "التوصيل")} {o.delivery} {egp}
                  </p>
                )}
                <h2 className="amount">
                  {due(o) && !o.settled
                    ? t("COD due ", "المطلوب ") + money(due(o)) + " " + egp
                    : t("PAID", "مدفوع") + " — " + pay[o.method]}
                </h2>
                {o.items.map((p, j) => (
                  <div key={j}>
                    {p.qty} × {p.sku} {p.name} {p.variant}{" "}
                    {invoice && money(p.price * p.qty)}
                  </div>
                ))}
                {invoice && (
                  <p>
                    {t("Total", "الإجمالي")} {money(total(o))} {egp} ·{" "}
                    {t("Prepaid", "مقدم")} {o.paid}
                  </p>
                )}
              </article>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
