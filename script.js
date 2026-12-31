"use strict";
const $ = (s) => document.querySelector(s),
  all = (s) => [...document.querySelectorAll(s)];
const email = "mohammadalshahat2207@gmail.com",
  phone = "+201055670946",
  modal = $("dialog"),
  panel = $("#panel");
let quiet = matchMedia("(prefers-reduced-motion: reduce)").matches,
  audio,
  enabled = false,
  timer;
function motion() {
  document.body.classList.toggle("quiet", quiet);
}
motion();
function beep(freq = 700) {
  if (!enabled || !(window.AudioContext || window.webkitAudioContext)) return;
  audio ||= new (window.AudioContext || window.webkitAudioContext)();
  audio.resume();
  const osc = audio.createOscillator(),
    gain = audio.createGain();
  osc.frequency.value = freq;
  gain.gain.value = 0.045;
  gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 0.09);
  osc.connect(gain).connect(audio.destination);
  osc.start();
  osc.stop(audio.currentTime + 0.1);
}
$("#sound").onclick = (e) =>
  (e.target.textContent = "SFX " + ((enabled = !enabled) ? "ON" : "OFF"));
document.addEventListener("click", (e) => {
  if (e.target.closest("button,a")) beep();
});
async function copy(value) {
  try {
    await navigator.clipboard.writeText(value);
  } catch {
    prompt("Copy this value", value);
    return;
  }
  const out = modal.open ? $("#panel output") : $("aside");
  if (out) {
    clearTimeout(timer);
    out.textContent = "Copied ✓";
    timer = setTimeout(() => (out.textContent = ""), 2000);
  }
}
all("[data-copy]").forEach(
  (b, i) => (b.onclick = () => copy([email, phone][i])),
);
const projects = [
  [
    "E-BNU Student Portal",
    "Student services in one portal.",
    "Student-facing web interface for Benha National University.",
    "Web",
    "https://misr-gate.online/E-BNU/",
  ],
  [
    "Tutoring Center LMS / Rollcall",
    "QR attendance, cash payments and homework tracking.",
    "Grade → Group → Student. Browser pilot with sample records, separate from the Next.js and Prisma application.",
    "Web Next.js Prisma",
    "./rollcall/",
  ],
  [
    "electro-egypt",
    "E-commerce with a playable penalty challenge.",
    "Next.js storefront with TypeScript, Prisma data access and Auth.js authentication.",
    "Web Next.js TypeScript Prisma Auth.js",
    "#lab",
    2,
  ],
  [
    "DokkanDesk / دكان ديسك",
    "Shop the collection, place a demo order and see it in the seller dashboard.",
    "Arabic and English storefront, bag, COD checkout and inventory. The portfolio uses browser storage. The deployable version includes a private Node.js and SQLite backend. Created by ENG ALSHAHAT.",
    "Web Next.js TypeScript IndexedDB",
    "./dokkandesk/",
  ],
  [
    "حنفي / 7hanafy Mini-Sumo",
    "Black and red tracked competition robot.",
    "HC-05 Bluetooth → ATmega328P → L298N dual drive → tracks. Powered by 18650 cells.",
    "ATmega328P L298N Bluetooth",
    "#sumo",
  ],
  [
    "BLE Motorized Catapult",
    "Encoder-driven mechanics project at BNU.",
    "ESP32 DevKit V1 → L298N → 250 RPM GA25-370 12V encoder motor. LM2596, 18650 pack and 90° rubber band stopper.",
    "ESP32 Bluetooth L298N",
    "#lab",
    0,
  ],
  [
    "Smart Traffic Intersection",
    "Vision-triggered priority and accessible crossings.",
    "Camera → Raspberry Pi 5 vision region → Arduino signal controller. Emergency and pedestrian modes override normal timing.",
    "Arduino Vision Raspberry-Pi",
    "#lab",
    1,
  ],
];
function jump(id) {
  location.hash = id;
  $("#" + id).scrollIntoView();
}
function openProject(i) {
  const [name, desc, detail, tags, url, sim] = projects[i];
  panel.innerHTML =
    "<small>CASE 0" +
    (i + 1) +
    " / QUICK SPECS</small><h3>" +
    name +
    "</h3><p>" +
    desc +
    "</p><b>Architecture & components</b><p>" +
    detail +
    "</p><p>" +
    tags +
    '</p><button class="red">Open ' +
    (sim != null ? "sandbox" : i === 4 ? "case study" : "live site") +
    " ↗</button><button>Copy URL</button><output></output>";
  const [go, share] = all("#panel button");
  // Keep unavailable external sites as historical references only.
  if (i === 0 || i === 4) {
    go.remove();
    share.textContent = "Copy case study URL";
    if (i === 0) {
      const note = document.createElement("p");
      note.textContent = "Portal offline · Former address: " + url;
      share.before(note);
    }
  }
  go.onclick = () => {
    modal.close();
    if (sim != null) launch(sim);
    else location.href = url;
  };
  share.onclick = () =>
    copy(new URL(i === 0 ? "#ebnu" : sim != null ? "#sim" + sim : url, location.href).href);
  modal.showModal();
}
function render(filter = 0) {
  $("#cards").replaceChildren();
  all("#filters button").forEach((b, i) =>
    b.classList.toggle("active", i === filter),
  );
  all("#tags button").forEach((b) =>
    b.classList.toggle("active", b.textContent === filter),
  );
  projects.forEach(([name, desc, , tags], i) => {
    if (
      typeof filter === "string"
        ? !tags.split(" ").includes(filter)
        : filter && filter !== (i < 4 ? 1 : 2)
    )
      return;
    const card = document.createElement("article");
    if (i === 4) card.id = "sumo";
    card.innerHTML =
      "<small>0" +
      (i + 1) +
      " / " +
      (i
        ? i < 4
          ? "SYSTEMS"
          : "ROBOTICS"
        : '<span class="dot">APPROVED OCT 2026</span>') +
      "</small><h3>" +
      name +
      "</h3><p>" +
      desc +
      "</p><button>Quick specs +</button>";
    card.querySelector("button").onclick = () => openProject(i);
    $("#cards").append(card);
    if (!quiet)
      card.animate(
        [{ opacity: 0, transform: "translateY(15px)" }, { opacity: 1 }],
        { duration: 320, delay: i * 30, fill: "backwards" },
      );
  });
}
for (const tag of new Set(projects.flatMap((p) => p[3].split(" ")))) {
  const b = document.createElement("button");
  b.textContent = tag;
  b.onclick = () => {
    render(tag);
    jump("projects");
  };
  $("#tags").append(b);
}
all("#filters button").forEach((b, i) => (b.onclick = () => render(i)));
render();
$("#close").onclick = () => modal.close();
function palette() {
  modal.close();
  const commands = all("section")
    .map((s) => ["Go to " + s.id, () => jump(s.id)])
    .concat(
      ["Catapult", "Traffic", "Penalty"].map((n, i) => [
        "Launch " + n,
        () => launch(i),
      ]),
      [
        [
          "Ambulance override",
          () => {
            launch(1);
            $("#override").click();
          },
        ],
        [
          "Shoot penalty",
          () => {
            launch(2);
            $("#kick").click();
          },
        ],
        ["Toggle sound", () => $("#sound").click()],
        [
          "Reduced motion " + (quiet ? "OFF" : "ON"),
          () => {
            quiet = !quiet;
            dirty = true;
            motion();
            document.getElementById("fps").textContent = quiet
              ? "STATIC"
              : "LIVE";
          },
        ],
        ["Copy email", () => copy(email)],
        ["Copy WhatsApp", () => copy(phone)],
      ],
    );
  panel.innerHTML =
    '<input placeholder="Search commands…" aria-label="Search commands"><div></div>';
  const search = panel.querySelector("input");
  for (const [name, fn] of commands) {
    const b = document.createElement("button");
    b.textContent = name;
    b.onclick = () => {
      modal.close();
      fn();
    };
    panel.querySelector("div").append(b);
  }
  search.oninput = () =>
    all("#panel button").forEach(
      (b) =>
        (b.hidden = !b.textContent
          .toLowerCase()
          .includes(search.value.toLowerCase())),
    );
  search.onkeydown = (e) => {
    if (e.key === "Enter") $("#panel button:not([hidden])")?.click();
  };
  modal.showModal();
  search.focus();
}
$("#cmd").onclick = palette;
document.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    palette();
  }
});
// FormSubmit AJAX stays on this page. Use an absolute return URL on project deployments.
const form = $("form");
if (location.pathname.startsWith("/mohammadalshahat/"))
  form.elements._next.value = new URL("./thankyou.html", location.href).href;
form.onsubmit = async (e) => {
  e.preventDefault();
  const status = form.querySelector("p"),
    send = form.querySelector("button"),
    abort = new AbortController();
  const timeout = setTimeout(() => abort.abort(), 15000);
  send.disabled = true;
  status.textContent = "Sending…";
  try {
    const res = await fetch("https://formsubmit.co/ajax/" + email, {
      method: "POST",
      body: new FormData(form),
      headers: { Accept: "application/json" },
      signal: abort.signal,
    });
    if (!res.ok || String((await res.json()).success) !== "true") throw Error();
    status.textContent = "Message submitted. Thank you!";
    form.reset();
  } catch {
    status.textContent =
      "Delivery unconfirmed. Please use the email or WhatsApp link.";
  } finally {
    clearTimeout(timeout);
    send.disabled = false;
  }
};
// Grid and telemetry share a throttled animation clock.
const grid = $("#grid"),
  g = grid.getContext("2d"),
  sections = all("section");
let x = 0,
  y = 0,
  last = 0,
  frames = 0,
  stamp = performance.now(),
  dirty = true;
function resize() {
  grid.width = innerWidth;
  grid.height = innerHeight;
  dirty = true;
}
resize();
addEventListener("resize", resize);
addEventListener("pointermove", (e) => {
  x = e.clientX;
  y = e.clientY;
  $("#xy").textContent = "X " + Math.round(x) + " Y " + Math.round(y);
  dirty = true;
});
function scrollInfo() {
  const id =
    sections
      .filter((s) => s.getBoundingClientRect().top < innerHeight * 0.4)
      .pop()?.id || "overview";
  $("#section").textContent = "#" + id;
  $(".strip i").style.width = $("#pct").textContent =
    Math.round(
      (100 * scrollY) /
        Math.max(1, document.documentElement.scrollHeight - innerHeight),
    ) + "%";
  all(".links a").forEach((a) =>
    a.classList.toggle("active", a.hash === "#" + id),
  );
  dirty = true;
}
addEventListener("scroll", scrollInfo);
scrollInfo();
function background(t) {
  requestAnimationFrame(background);
  if (t - last < 33 || (quiet && !dirty)) return;
  last = t;
  dirty = false;
  frames++;
  if (t - stamp > 900) {
    $("#fps").textContent = quiet
      ? "STATIC"
      : Math.round((frames * 1000) / (t - stamp)) + " FPS";
    stamp = t;
    frames = 0;
  }
  const w = grid.width,
    h = grid.height,
    d = quiet ? 0 : scrollY * 0.16;
  if (quiet) t = 0;
  g.clearRect(0, 0, w, h);
  g.fillStyle = "#1113150b";
  for (let a = 0; a < w; a += 48) g.fillRect(a, 0, 1, h);
  for (let b = -d % 48; b < h; b += 48) g.fillRect(0, b, w, 1);
  g.strokeStyle = "#11131530";
  g.fillStyle = "#b91c1c55";
  for (let i = 1; i <= 32; i++) {
    let a = (i * 233 + Math.sin(i + t / 3000) * 28 + w) % w,
      b = (((i * 173 + t / 120 - d * 2) % h) + h) % h;
    if (Math.hypot(a - x, b - y) < 180 && !quiet) {
      a += (x - a) * 0.22;
      b += (y - b) * 0.22;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(a, b);
      g.stroke();
    }
    g.fillRect(a - 5, b, 11, 1);
    g.fillRect(a, b - 5, 1, 11);
    if (i % 4 === 0) {
      g.beginPath();
      g.arc(a, b, 10, 0, Math.PI * 2);
      g.stroke();
    }
  }
}
requestAnimationFrame(background);
const reveal = new IntersectionObserver((entries) =>
  entries.forEach(({ target, isIntersecting }) => {
    if (isIntersecting) {
      target.classList.add("enter");
      reveal.unobserve(target);
    }
  }),
);
sections.slice(1).forEach((s) => reveal.observe(s));

form.elements._next.disabled = false;
if (!quiet)
  all(".numbers b").forEach((b) => {
    const goal = +b.textContent,
      start = performance.now();
    function count(t) {
      const value = Math.max(0, Math.min(goal, Math.floor((t - start) / 110)));
      b.textContent = String(value).padStart(2, "0");
      if (value < goal) requestAnimationFrame(count);
    }
    requestAnimationFrame(count);
  });


