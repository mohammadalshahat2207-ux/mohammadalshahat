import { useEffect, useState } from "react";
import type { Catalog } from "./commerce";
import { checkout, hosted, readCatalog } from "./access";
import { ShoppingBag, Plus, Minus, Search, X } from "lucide-react";
import "./shop.css";
type Item = Catalog["products"][number];
function Art({ p }: { p: Item }) {
  if (p.image) return <img className="art" alt={p.name} src={p.image} />;
  if (!/^DK-1(0[1-9]|1[012])$/.test(p.sku))
    return <div className="art blank">{p.name}</div>;
  const i = +p.sku.slice(3) - 101,
    long = [0, 4, 8].includes(i);
  return (
    <svg className="art" viewBox="0 0 300 320" aria-label={p.name}>
      <g
        stroke="#33332b"
        strokeWidth="1.4"
        strokeLinejoin="round"
        fill={
          [
            "#d4b995",
            "#333639",
            "#faf9f3",
            "#777951",
            "#476581",
            "#f5e7d1",
            "#f7f6ee",
            "#b57240",
            "#9ebad0",
            "#9a9993",
            "#263c54",
            "#242727",
          ][i]
        }
      >
        {i === 6 ? (
          <g transform="rotate(-13 150 165)">
            <path d="M30 197L44 125Q73 154 111 134L135 111L190 166Q213 180 249 185Q274 191 270 212L29 212Z" />
            <path d="M28 200Q175 213 272 199V218Q173 228 28 218Z" />
            <path
              fill="none"
              d="M44 140L80 155L100 197M110 136L153 182L190 166M122 148l26 -16m-15 25 26 -15m-14 25 25 -14M198 203L216 179"
            />
          </g>
        ) : i === 3 || i === 7 ? (
          <>
            <path
              stroke={i === 3 ? "#777951" : "#b57240"}
              strokeWidth="13"
              fill="none"
              d={
                i === 3
                  ? "M101 173V90C101 20 199 20 199 90V173"
                  : "M57 171Q81 -37 240 164"
              }
            />
            <path
              d={
                i === 3
                  ? "M49 109H251L234 267H66Z"
                  : "M46 148H254V236Q254 253 232 253H68Q46 253 46 236Z"
              }
            />
            <path
              d={
                i === 3
                  ? "M59 122H241M76 256H225M94 110V151H109V110M191 110V151H206V110"
                  : "M46 153Q150 247 254 153M140 191H160V212H140Z"
              }
              fill="none"
            />
          </>
        ) : i === 1 || i === 9 ? (
          <>
            <path d="M85 33H215L241 283L166 288L150 111L134 288L59 283Z" />
            <path
              stroke="white"
              opacity=".65"
              fill="none"
              d="M84 49H216M84 90L116 50M216 90L184 50M150 50V111M159 50V92L150 95M60 270L134 275M166 275L240 270M104 111L91 263M196 111L209 263"
            />
          </>
        ) : (
          <>
            <path
              d={
                long
                  ? "M111 46L51 70L17 253L58 262L80 149L76 279Q150 292 224 279L220 149L242 262L283 253L249 70L189 46Z"
                  : "M111 49L59 68L17 145L66 169L83 141L78 272H222L217 141L234 169L283 145L241 68L189 49Z"
              }
            />
            <g
              fill="none"
              stroke={[4, 10, 11].includes(i) ? "#ece7d9" : "#675e50"}
            >
              <path
                d={
                  long
                    ? "M51 71Q86 88 80 149M249 71Q214 88 220 149M20 236L61 245M280 236L239 245M79 268Q150 281 221 268M146 86V274M154 86V274M170 112H205V150L187 159L170 150Z"
                    : "M59 68L83 141M241 68L217 141M80 261H220M22 135L71 159M229 159L278 135"
                }
              />
              {long || i === 10 ? (
                <>
                  <path d="M108 49L120 34H180L192 49L182 88L150 69L118 88ZM120 34L150 69L180 34" />
                  {Array.from({ length: long ? 7 : 2 }, (_, j) => (
                    <circle
                      key={j}
                      cx="150"
                      cy={82 + j * 29}
                      r="2.5"
                      fill="#fbf6e9"
                    />
                  ))}
                </>
              ) : (
                <path d="M111 49C116 95 184 95 189 49M101 54C107 104 193 104 199 54" />
              )}
            </g>
          </>
        )}
      </g>
    </svg>
  );
}
export default function Shop({
  ar,
  lang,
}: {
  ar: boolean;
  lang: (a: boolean) => void;
}) {
  const [data, set] = useState<Catalog>(),
    [bag, change] = useState<{ sku: string; qty: number }[]>([]),
    [panel, open] = useState(""),
    [selected, view] = useState<Item>(),
    [q, find] = useState(""),
    [sort, order] = useState(""),
    [busy, wait] = useState(false),
    [err, fail] = useState(false),
    [receipt, done] = useState<{ id: string; total: number }>(),
    [key, token] = useState("");
  const t = (a: string, b: string) => (ar ? b : a);
  useEffect(() => {
    readCatalog()
      .then((d) => {
        set(d);
        change(JSON.parse(localStorage.shopBag || "[]"));
        token(sessionStorage.purchase || crypto.randomUUID());
        document.title = d.name;
      })
      .catch(() => fail(true));
  }, []);
  if (!data)
    return (
      <main>
        {err ? (
          <button onClick={() => location.reload()}>
            {t("Retry", "إعادة المحاولة")}
          </button>
        ) : (
          "…"
        )}
      </main>
    );
  const demo = !hosted(),
    { products, shipping, name, logo } = data;
  const cash = (n: number) =>
    n.toLocaleString("en-US", { maximumFractionDigits: 2 }) + t(" EGP", " ج.م");
  const lines = bag.flatMap((b) => {
    const p = products.find((x) => x.sku === b.sku);
    return p ? [{ ...p, qty: b.qty }] : [];
  });
  const count = lines.reduce((s, p) => s + p.qty, 0),
    sum = lines.reduce((s, p) => s + p.price * p.qty, 0);
  function adjust(p: Item, delta: number) {
    const qty = (lines.find((x) => x.sku === p.sku)?.qty || 0) + delta;
    if (qty > p.stock && delta > 0) return;
    const next = bag.filter((x) => x.sku !== p.sku);
    if (qty > 0) next.push({ sku: p.sku, qty });
    change(next);
    localStorage.setItem("shopBag", JSON.stringify(next));
    token(crypto.randomUUID());
    sessionStorage.removeItem("purchase");
  }
  const filtered = products
    .filter((p) =>
      (p.name + " " + p.variant + " " + p.sku)
        .toLowerCase()
        .includes(q.trim().toLowerCase()),
    )
    .sort((a, b) =>
      sort === "asc"
        ? a.price - b.price
        : sort === "desc"
          ? b.price - a.price
          : 0,
    );
  const add = (p: Item) => {
    const full = (lines.find((x) => x.sku === p.sku)?.qty || 0) >= p.stock;
    return (
      <button
        className="buy"
        disabled={full}
        onClick={() => {
          adjust(p, 1);
          open("bag");
        }}
      >
        {!p.stock
          ? t("Sold out", "نفد المخزون")
          : full
            ? t("All in bag", "كل الكمية بالحقيبة")
            : t("Add to bag", "أضف للحقيبة")}
        <Plus />
      </button>
    );
  };
  const delivery = t("Delivery", "الشحن"),
    bagTitle = t("Shopping bag", "حقيبة التسوق"),
    pay = t("Cash on delivery", "الدفع عند الاستلام");
  const summary = (
    <div className="totals">
      <div>
        {t("Subtotal", "المنتجات")}
        <b>{cash(sum)}</b>
      </div>
      <div>
        {delivery}
        <b>{cash(shipping)}</b>
      </div>
      <div>
        {t("Total due", "المطلوب")}
        <b>{cash(sum + shipping)}</b>
      </div>
    </div>
  );
  return (
    <div className="boutique">
      <div className="ribbon">
        {demo
          ? t(
              "Demo shop · Use sample details only · No shipments",
              "متجر تجريبي · استخدم بيانات وهمية فقط · لا يوجد شحن",
            )
          : pay + " · " + delivery + " " + cash(shipping)}
      </div>
      <div className="mast">
        <div className="wordmark">
          {logo && <img src={logo} alt="" />}
          {name}
        </div>
        <button
          onClick={() => {
            lang(!ar);
            localStorage.setItem("lang", ar ? "en" : "ar");
          }}
        >
          {t("العربية", "English")}
        </button>
        <button onClick={() => open("bag")}>
          <ShoppingBag />
          {t("Bag", "الحقيبة")} ({count})
        </button>
      </div>
      <div className="rack">
        <div className="shopheading">
          <h1>{t("The collection", "المجموعة")}</h1>
          <span>
            {cash(shipping)} {delivery}　/　{pay}
          </span>
        </div>
        <div className="shoptools">
          <label>
            <Search />
            <input
              value={q}
              placeholder={t(
                "Search collection",
                "ابحث بالمنتج أو المقاس أو اللون",
              )}
              onChange={(e) => find(e.target.value)}
            />
          </label>
          <select
            aria-label={t("Sort", "ترتيب")}
            value={sort}
            onChange={(e) => order(e.target.value)}
          >
            <option value="">{t("Featured", "المختارات")}</option>
            <option value="asc">{t("Price: low first", "السعر الأقل")}</option>
            <option value="desc">
              {t("Price: high first", "السعر الأعلى")}
            </option>
          </select>
        </div>
        <div className="rails">
          {filtered.map((p) => (
            <div key={p.sku}>
              <button
                className="inspect"
                onClick={() => {
                  view(p);
                  open("item");
                }}
              >
                <Art p={p} />
                <span>{p.name}</span>
              </button>
              <div className="variant">{p.variant}</div>
              <div className="shopprice">
                <b>{cash(p.price)}</b>
                {add(p)}
              </div>
            </div>
          ))}
        </div>
        {!filtered.length && <p>{t("No products found", "لا توجد منتجات")}</p>}
        <div className="shopfoot">
          {data.phone && <a href={"tel:" + data.phone}>{data.phone}</a>}
          <a href="?desk">
            {demo
              ? t("View demo orders", "عرض الطلبات التجريبية")
              : t("Owner login", "دخول الإدارة")}
          </a>
          CREATED BY ENG ALSHAHAT
        </div>
      </div>
      {panel && (
        <div
          className="curtain"
          onClick={(e) => {
            if (e.target === e.currentTarget && !busy) open("");
          }}
        >
          <aside role="dialog" aria-modal="true">
            <div className="drawerhead">
              <h2>
                {panel === "bag"
                  ? bagTitle
                  : panel === "item"
                    ? selected?.name
                    : panel === "done"
                      ? t("Order received", "استلمنا طلبك")
                      : t("Checkout", "إتمام الطلب")}
              </h2>
              <button
                disabled={busy}
                aria-label="Close"
                onClick={() => open("")}
              >
                <X />
              </button>
            </div>
            {panel === "item" && selected && (
              <>
                <Art p={selected} />
                <h2>
                  {selected.variant} · {cash(selected.price)}
                </h2>
                <p>{selected.description}</p>
                {add(selected)}
              </>
            )}
            {panel === "bag" && (
              <>
                {lines.map((p) => (
                  <div className="bagline" key={p.sku}>
                    <Art p={p} />
                    <div>
                      <b>{p.name}</b>
                      <p>{p.variant}</p>
                      <div className="row">
                        <button onClick={() => adjust(p, -1)}>
                          <Minus />
                        </button>
                        {p.qty}
                        <button
                          disabled={p.qty >= p.stock}
                          onClick={() => adjust(p, 1)}
                        >
                          <Plus />
                        </button>
                      </div>
                    </div>
                    <b>{cash(p.price * p.qty)}</b>
                  </div>
                ))}
                {count ? (
                  <>
                    {summary}
                    <button
                      className="buy"
                      onClick={() => {
                        fail(false);
                        open("checkout");
                      }}
                    >
                      {t("Checkout", "إتمام الطلب")}
                    </button>
                  </>
                ) : (
                  <p>{t("Your bag is empty", "حقيبتك فارغة")}</p>
                )}
                <button onClick={() => open("")}>
                  {t("Continue shopping", "متابعة التسوق")}
                </button>
              </>
            )}
            {panel === "checkout" && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (busy) return;
                  wait(true);
                  fail(false);
                  const f = new FormData(e.currentTarget),
                    val = (k: string) => String(f.get(k)).trim();
                  sessionStorage.setItem("purchase", key);
                  try {
                    const r = await checkout({
                      requestId: key,
                      name: val("name"),
                      phone: val("phone"),
                      gov: val("gov"),
                      city: val("city"),
                      address: val("address"),
                      shipping,
                      items: lines.map(({ sku, qty, price }) => ({
                        sku,
                        qty,
                        price,
                      })),
                    });
                    done(r);
                    change([]);
                    localStorage.removeItem("shopBag");
                    sessionStorage.removeItem("purchase");
                    token(crypto.randomUUID());
                    open("done");
                    readCatalog()
                      .then(set)
                      .catch(() => {});
                  } catch {
                    fail(true);
                  } finally {
                    wait(false);
                  }
                }}
              >
                {demo && (
                  <p>
                    {t(
                      "Demo only. Enter fictional details.",
                      "تجربة فقط، أدخل بيانات وهمية.",
                    )}
                  </p>
                )}
                {["name", "phone", "gov", "city", "address"].map((k, i) => (
                  <label key={k}>
                    {
                      (ar
                        ? [
                            "الاسم بالكامل",
                            "رقم الموبايل",
                            "المحافظة",
                            "المدينة",
                            "الشارع والمبنى والشقة",
                          ]
                        : [
                            "Full name",
                            "Mobile number",
                            "Governorate",
                            "City",
                            "Street, building and apartment",
                          ])[i]
                    }
                    <input
                      required
                      name={k}
                      minLength={2}
                      maxLength={300}
                      type={i === 1 ? "tel" : "text"}
                      pattern={i === 1 ? "01[0125][0-9]{8}" : undefined}
                      placeholder={i === 1 ? "01XXXXXXXXX" : ""}
                    />
                  </label>
                ))}
                <p>{pay}</p>
                {summary}
                {err && (
                  <p role="alert">
                    {t(
                      "Order not confirmed. Check connection and details, or refresh to review prices and stock.",
                      "لم يتأكد الطلب. راجع الاتصال والبيانات أو حدّث الصفحة لمراجعة المخزون والأسعار.",
                    )}
                  </p>
                )}
                <button className="buy" disabled={busy}>
                  {busy
                    ? "…"
                    : demo
                      ? t("Place demo order", "تأكيد الطلب التجريبي")
                      : t("Place order", "تأكيد الطلب")}
                </button>
                <button
                  disabled={busy}
                  type="button"
                  onClick={() => open("bag")}
                >
                  {t("Edit bag", "تعديل الحقيبة")}
                </button>
              </form>
            )}
            {panel === "done" && receipt && (
              <>
                <h1>{receipt.id}</h1>
                <p>
                  {pay} · {cash(receipt.total)}
                </p>
                <p>
                  {demo
                    ? t(
                        "Saved in this browser. Nothing will be shipped.",
                        "تم الحفظ في المتصفح فقط. لن يتم الشحن.",
                      )
                    : t(
                        "Keep this order number for delivery enquiries.",
                        "احتفظ برقم الطلب لمتابعة الشحن.",
                      )}
                </p>
                {demo && (
                  <a href="?desk">
                    {t("See order in DokkanDesk", "شاهد الطلب في دكان ديسك")}
                  </a>
                )}
                <button className="buy" onClick={() => open("")}>
                  {t("Continue shopping", "متابعة التسوق")}
                </button>
              </>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}

