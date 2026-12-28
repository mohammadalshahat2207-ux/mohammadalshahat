"use strict";
const screenCanvas = $("#screen"),
  ctx = screenCanvas.getContext("2d"),
  ink = "#111315",
  red = "#b91c1c",
  green = "#0f5132",
  white = "#fff";
const box = (x, y, w, h, c) => {
  ctx.fillStyle = c;
  ctx.fillRect(x, y, w, h);
};
function ball(x, y, r, c) {
  ctx.fillStyle = c;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, 7);
  ctx.fill();
}
function label(s, x, y, c = ink) {
  ctx.fillStyle = c;
  ctx.font = "bold 19px monospace";
  ctx.fillText(s, x, y);
}
function line(x, y, a, b, c, w = 2) {
  ctx.strokeStyle = c;
  ctx.lineWidth = w;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(a, b);
  ctx.stroke();
}
function stats(s) {
  if ($("#stats").textContent !== s) $("#stats").textContent = s;
}
let mode = 0,
  visible = false,
  particles = [],
  previous = 0;
function launch(i, scroll = true) {
  mode = i;
  particles = [];
  all("#tabs button").forEach((b, n) => b.classList.toggle("active", i === n));
  all("#controls>div").forEach((d, n) => (d.hidden = i !== n));
  if (scroll) jump("lab");
}
all("#tabs button").forEach((b, i) => (b.onclick = () => launch(i)));
function byHash() {
  if (location.hash === "#ebnu") {
    render();
    $("#projects").scrollIntoView();
    openProject(0);
  }
  if (/^#sim[012]$/.test(location.hash)) {
    launch(+location.hash.at(-1), false);
    $("#lab").scrollIntoView();
  }
  if (location.hash === "#sumo") {
    render();
    $("#sumo").scrollIntoView();
  }
}
addEventListener("hashchange", byHash);
launch(0, false);
byHash();
function burst(x, y) {
  if (quiet) return;
  particles = Array.from({ length: 45 }, (_, i) => ({
    x,
    y,
    u: Math.random() * 400 - 200,
    v: -Math.random() * 310,
    c: [red, green, "#eca521"][i % 3],
  }));
}
// Ideal projectile from ground level. Stored shots retain their launch parameters.
const [angle, rpm] = all("input[type=range]"),
  gravity = $("select");
let shot = null,
  trails = [],
  target = 12,
  hits = 0,
  shots = 0,
  shake = 0;
function model() {
  const a = (angle.value * Math.PI) / 180,
    v = rpm.value * 0.06,
    g = +gravity.value,
    u = v * Math.cos(a),
    w = v * Math.sin(a),
    time = (2 * w) / g;
  return { u, w, g, time, v, range: u * time, height: (w * w) / (2 * g) };
}
$("#target").onclick = () =>
  (target = 2 + Math.floor(Math.random() * (225 / gravity.value - 2)));
gravity.onchange = () => {
  trails = [];
  $("#target").click();
};
function lock(on) {
  [angle, rpm, gravity, $("#fire"), $("#target")].forEach(
    (b) => (b.disabled = on),
  );
}
$("#fire").onclick = () => {
  if (!shot) {
    shot = { ...model(), t: -0.28 };
    lock(true);
    beep(280);
  }
};
function trajectory(dt) {
  const m = model(),
    scale = Math.min(
      625 / Math.max(target, 16, m.range, ...trails.map((s) => s.range)),
      286 / Math.max(6, m.height, ...trails.map((s) => s.height)),
    );
  const [a, r] = all("#controls output");
  a.value = angle.value + "°";
  r.value = rpm.value + " · " + m.v.toFixed(1) + " m/s";
  shake = Math.max(0, shake - dt);
  if (shake && !quiet) ctx.translate(Math.sin(shake * 100) * 4, shake * 16);
  for (let i = 0; i < 760; i += 38)
    for (let j = 0; j < 420; j += 38) box(i, j, 2, 2, "#bac4c7");
  box(0, 361, 760, 3, ink);
  label("BNU / CATAPULT", 20, 32);
  label("HITS " + hits + " / " + shots, 570, 32, green);
  const tx = 95 + target * scale;
  box(tx, 294, 3, 67, red);
  box(tx, 294, 32, 19, red);
  label(target + " m", tx - 18, 285, red);
  for (let i = 0; i <= 5; i++)
    label(((i * 125) / scale).toFixed(1), 95 + i * 125 - 14, 393);
  function point(s, t) {
    return [95 + s.u * t * scale, 354 - (s.w * t - (s.g * t * t) / 2) * scale];
  }
  for (const s of [...trails, m])
    for (let i = 0; i <= 90; i++)
      ball(
        ...point(s, (s.time * i) / 90),
        s === m ? 2.4 : 1.5,
        s === m ? red : "#879399",
      );
  const theta = shot ? (Math.min(1, 1 + shot.t / 0.28) * Math.PI) / 2 : 0;
  box(12, 371, 102, 16, ink);
  box(102, 350, 6, 32, red);
  line(95, 383, 95 - 29 * Math.cos(theta), 383 - 29 * Math.sin(theta), ink, 9);
  ball(95, 383, 8, red);
  if (!shot || shot.t < 0)
    ball(95 - 29 * Math.cos(theta), 383 - 29 * Math.sin(theta), 7, red);
  if (shot) {
    shot.t += dt;
    if (shot.t >= 0) ball(...point(shot, Math.min(shot.t, shot.time)), 8, ink);
    if (shot.t >= shot.time) {
      shots++;
      const hit = Math.abs(shot.range - target) <= 1;
      if (hit) hits++;
      burst(...point(shot, shot.time));
      shake = 0.18;
      beep(hit ? 980 : 120);
      trails.push(shot);
      if (trails.length > 10) trails.shift();
      shot = null;
      lock(false);
    }
  }
  stats(
    "H_max " +
      m.height.toFixed(2) +
      " m  /  " +
      m.time.toFixed(2) +
      " s  /  Range " +
      m.range.toFixed(2) +
      " m  /  Impact " +
      m.v.toFixed(1) +
      " m/s",
  );
}
// All red separates perpendicular flows. Special requests clear the road first.
const names = ["N/S", "Clear", "E/W", "Clear", "Ambulance", "Crossing"],
  durations = [7, 2, 7, 2, 9, 6];
let phase = 0,
  left = 7,
  pending = null,
  paused = false,
  clock = 0,
  log = [];
function change(n) {
  phase = n;
  left = durations[n];
  log.unshift(
    new Date().toLocaleTimeString() + "  " + names[n] + "  " + left + "s",
  );
  $("pre").textContent = log.slice(0, 4).join("\n");
  all("#phases button").forEach((b, i) =>
    b.classList.toggle("active", i === n),
  );
}
function next() {
  const n = pending ?? [1, 2, 3, 0, 3, 0][phase];
  pending = null;
  change(n);
}
function request(n) {
  paused = false;
  $("#pause").textContent = "Pause";
  pending = n;
  change(1);
}
names.forEach((s, i) => {
  const b = document.createElement("button");
  b.textContent = s;
  b.onclick = () => {
    if (i === 1 || i === 3) {
      pending = null;
      change(i);
    } else request(i);
  };
  $("#phases").append(b);
});
change(0);
$("#normal").onclick = () => request(0);
$("#override").onclick = () => request(4);
$("#walk").onclick = () => request(5);
$("#pause").onclick = (e) =>
  (e.target.textContent = (paused = !paused) ? "Resume" : "Pause");
$("#step").onclick = next;
const cars = [-135, -160, -135, -160];
function traffic(dt) {
  if (paused) dt = 0;
  clock += dt;
  left -= dt;
  if (left <= 0) next();
  $("progress").value = left / durations[phase];
  box(0, 0, 760, 420, "#dce5df");
  box(310, 0, 140, 420, "#40464b");
  box(0, 140, 760, 140, "#40464b");
  for (let i = 0; i < 4; i++) {
    ctx.save();
    ctx.translate(380, 210);
    ctx.rotate((i * Math.PI) / 2);
    const go = i % 2 ? phase === 2 : phase === 0 || phase === 4;
    for (let j = 110; j < 400; j += 32) box(-1, -j, 2, 14, white);
    for (let j = -63; j < 70; j += 14) box(j, -99, 8, 24, white);
    box(-110, -134, 32, 62, ink);
    ball(-94, -118, 10, go ? "#555" : "#ff645b");
    ball(-94, -88, 10, go ? "#55dd94" : "#555");
    let y = cars[i];
    const ambulance = phase === 4 && i === 0;
    if (go || y !== -134) y += dt * (ambulance ? 205 : 145);
    if (!go && cars[i] <= -134) y = Math.min(-134, y);
    if (y > (i % 2 ? 410 : 240)) y = i % 2 ? -410 : -240;
    cars[i] = y;
    box(
      -54,
      y - 26,
      34,
      52,
      ambulance ? white : [red, "#ffbf42", "#699fbb", white][i],
    );
    box(-50, y + 5, 26, 10, ink);
    if (ambulance) {
      box(-48, y - 17, 22, 8, quiet || clock % 0.5 < 0.25 ? red : "#2078cc");
      box(-41, y - 24, 8, 22, red);
    }
    ctx.restore();
  }
  if (phase === 5) ball(310 + 140 * (1 - left / 6), 124, 10, red);
  ctx.strokeStyle = green;
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 4]);
  ctx.strokeRect(305, 8, 150, 128);
  ctx.setLineDash([]);
  label("CAM 01 / ROI", 20, 32, green);
  label(names[phase], 540, 390);
  stats(
    (paused ? "PAUSED · " : "") +
      names[phase] +
      " / " +
      left.toFixed(1) +
      " s" +
      (pending !== null ? " → " + names[pending] : ""),
  );
}
// Fixed goal coordinates keep touch, pointer and keyboard aim consistent.
let ax = 180,
  ay = 125,
  power = 0.5,
  tick = 0,
  kick = null,
  keeper = 380,
  goals = 0,
  tries = 0,
  streak = 0,
  best = 0;
try {
  best = Number(localStorage.getItem("ma-best")) || 0;
} catch {}
function aim(x, y) {
  ax = Math.max(74, Math.min(686, x));
  ay = Math.max(48, Math.min(264, y));
}
function pointer(e) {
  if (mode !== 2 || kick) return;
  const r = screenCanvas.getBoundingClientRect();
  aim(
    ((e.clientX - r.left) * 760) / r.width,
    ((e.clientY - r.top) * 420) / r.height,
  );
}
screenCanvas.onpointerdown = pointer;
screenCanvas.onpointermove = pointer;
screenCanvas.onkeydown = (e) => {
  if (mode !== 2) return;
  const dir = {
    ArrowUp: [0, -12],
    ArrowDown: [0, 12],
    ArrowLeft: [-12, 0],
    ArrowRight: [12, 0],
  };
  if (kick) return;
  if (dir[e.key]) {
    e.preventDefault();
    aim(ax + dir[e.key][0], ay + dir[e.key][1]);
  }
  if (e.code === "Space") {
    e.preventDefault();
    $("#kick").click();
  }
};
$("#kick").onclick = () => {
  if (kick) return;
  kick = {
    x: ax,
    y: ay,
    t: 0,
    duration: 0.94 - 0.54 * power,
    guess: ax + Math.random() * 200 - 100,
  };
  $("#result").textContent = "";
  beep(190);
};
function penalty(dt) {
  tick += dt;
  if (!kick) power = 0.5 + 0.5 * Math.sin(4 * tick);
  all("progress")[1].value = power;
  box(0, 0, 760, 420, green);
  for (let i = 0; i < 760; i += 100) box(i, 0, 50, 420, "#ffffff09");
  for (let i = 80; i <= 680; i += 20) box(i, 58, 1, 200, "#ffffff55");
  for (let j = 58; j <= 258; j += 20) box(80, j, 600, 1, "#ffffff55");
  box(74, 50, 612, 9, white);
  box(74, 50, 9, 210, white);
  box(677, 50, 9, 210, white);
  box(0, 258, 760, 2, white);
  let p = 0;
  if (kick) {
    kick.t += dt;
    p = Math.min(1, kick.t / kick.duration);
    const speed = (290 + streak * 36) * dt;
    keeper += Math.max(-speed, Math.min(speed, kick.guess - keeper));
  } else keeper += (380 - keeper) * Math.min(1, dt * 9);
  const ky = kick ? 190 + (kick.y - 190) * p : 190;
  ctx.save();
  ctx.translate(keeper, ky);
  ctx.rotate((keeper - 380) / 240);
  line(-14, 56, 0, 0, ink, 12);
  line(14, 56, 0, 0, ink, 12);
  line(-52, -14, 52, -14, "#ffbf42", 12);
  box(-16, -24, 32, 45, "#ffbf42");
  ball(0, -39, 14, ink);
  ctx.restore();
  ctx.strokeStyle = white;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(ax, ay, 19, 0, 7);
  ctx.stroke();
  line(ax - 26, ay, ax + 26, ay, white);
  line(ax, ay - 26, ax, ay + 26, white);
  const bx = 380 + (ax - 380) * p,
    by = 366 + (ay - 366) * p;
  ball(bx, by, 21 - 11 * p, white);
  ball(bx, by, 8 - 4 * p, ink);
  if (p === 1) {
    tries++;
    const miss = ax < 92 || ax > 668 || ay < 68 || ay > 249,
      goal = !miss && Math.abs(keeper - ax) > 57;
    if (goal) {
      goals++;
      streak++;
      burst(ax, ay);
      best = Math.max(best, streak);
      try {
        localStorage.setItem("ma-best", best);
      } catch {}
    } else streak = 0;
    $("#result").textContent = goal ? "GOAL!" : miss ? "Off target" : "Saved";
    beep(goal ? 1040 : 110);
    kick = null;
  }
  stats(
    "Goals " +
      goals +
      "/" +
      tries +
      " · Accuracy " +
      Math.round((100 * goals) / (tries || 1)) +
      "% · Streak " +
      streak +
      " · Best " +
      best,
  );
}
new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(
  screenCanvas,
);
function loop(t) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.05, (t - previous) / 1000);
  if (dt < 0.015) return;
  previous = t;
  if (!visible || modal.open) return;
  ctx.save();
  ctx.clearRect(0, 0, 760, 420);
  [trajectory, traffic, penalty][mode](dt);
  ctx.restore();
  if (!quiet)
    for (const p of particles) {
      p.x += dt * p.u;
      p.y += dt * p.v;
      p.v += dt * 550;
      box(p.x, p.y, 6, 7, p.c);
    }
}
requestAnimationFrame(loop);
