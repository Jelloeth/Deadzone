import {
  canvas,
  ink,
  random,
  tau,
  bone,
  amber,
  green,
  dark,
  red,
} from "./ink.js";
import { enemy, player, statusInk } from "./actors.js";
import { floor, walls } from "./terrain.js";
export { iconCanvas } from "./icons.js";
export { heroCanvas } from "./hero.js";

const danger = {
  radiation: "#dfd04e",
  electric: "#76d7ff",
  gravity: "#c7a3da",
  gas: "#c1db7b",
  spill: "#fc8b48",
  water: "#72a5bb",
  rubble: "#d7b28f",
};
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const white = "#f6edd6",
  cyan = "#97d7ff";
const cacheInk = {
  medical: "#ff8b74",
  research: cyan,
  hidden: green,
  industrial: amber,
  domestic: bone,
  military: "#cce093",
};

function tag(I, x, y, text, col = bone, size = 11) {
  const w = text.length * size * 0.605 + 12;
  I.rect("#101517ed", x - w / 2, y - size - 4, w, size + 9);
  I.rect(col, x - w / 2, y - size - 4, 2, size + 9);
  I.label(col, size, text, x + 1, y);
}
function hazard(c, I, h, t, reduced) {
  const { line, ring, circle, rect, glow } = I;
  const { x, y, r, kind } = h,
    col = danger[kind] || amber;
  const rng = random(x + y);
  const a = kind === "electric" && Math.sin(t * 4) > 0.65;
  c.save();
  c.translate(x, y);
  circle(col + (a && !reduced ? "41" : "23"), 0, 0, r);
  c.setLineDash([8, 5]);
  ring(col + "ca", a ? 3 : 1.5, 0, 0, r);
  c.setLineDash([]);
  for (let i = 0; i < 22; i++) {
    const phi = i * 2.41,
      d = r * rng() * 0.86;
    const X = Math.cos(phi) * d,
      Y = Math.sin(phi) * d;
    switch (kind) {
      case "water":
        line(col + "88", 2, X - 8, Y, X + Math.sin(t + i) * 5, Y + 2, X + 9, Y);
        break;
      case "rubble":
        rect("#231d19a8", X, Y, 13, 10);
        rect("#9a846c", X - 2, Y - 3, 13, 9);
        rect("#b09a84", X - 2, Y - 3, 11, 2);
        break;
      case "gravity":
        ring(col + "88", 1, 0, 0, d, phi + t * 2, phi + t * 2 + 1);
        break;
      case "electric":
        if (i % 4 === 0)
          line(
            a ? white : col + "96",
            a ? 2 : 1,
            0,
            0,
            X * 0.33 + Math.sin(t * 12 + i) * 16,
            Y * 0.4,
            X * 0.6,
            Y * 0.5,
            X,
            Y,
          );
        break;
      case "spill":
        circle("#a547184f", X, Y, rng() * 14 + 4);
        ring(col + "ab", 1, X, Y, 4 + 2 * Math.sin(t + i));
        break;
      case "gas":
        glow(
          col + "44",
          X + Math.sin(t + i) * 6,
          Y + Math.cos(t + i) * 8,
          r * 0.42,
        );
        break;
      default:
        circle(col + "bd", X, Y - 6 * Math.sin(i + t), 2);
    }
  }
  if (kind === "radiation") {
    circle(dark, 0, 0, 5);
    for (let i = 0; i < 3; i++)
      ring(dark, 15, 0, 0, 16, i * 2.094, i * 2.094 + 1.05);
  }
  tag(I, 0, -r + 12, kind.toUpperCase(), col, 10);
  c.restore();
}

function box(c, I, b, g) {
  const { rect, poly, line, circle, ring, glow } = I;
  const col = cacheInk[b.table] || amber,
    t = g.time;
  c.save();
  c.translate(Math.round(b.x), Math.round(b.y));
  if (b.open) c.globalAlpha = 0.45;
  const beacon = b.kind === "beacon";
  if (b.kind === "corpse") {
    circle("#481b19a9", 0, 0, 17);
    line(dark, 8, -18, 8, -4, 6, 2, -5, 13, -9);
    line("#6a674d", 6, -18, 8, -4, 6, 2, -5, 13, -9);
    rect(dark, -7, -10, 15, 18);
    rect("#74705b", -6, -8, 13, 13);
    circle(dark, 9, -4, 7);
    circle("#92877a", 9, -5, 5);
    rect(col, -4, -3, 7, 3);
  } else if (b.kind === "car") {
    rect("#141717a6", -27, -14, 68, 40);
    rect(dark, -33, -18, 66, 36);
    rect("#786250", -31, -16, 62, 32);
    rect("#a37e63", -31, -16, 62, 3);
    rect("#2e3938", -17, -12, 36, 24);
    rect("#766859", -12, -14, 22, 28);
    rect("#908273", -12, -14, 22, 3);
    poly("#657575", 12, -9, 17, -11, 17, 10);
    rect(col, -32, -12, 4, 24);
    rect(dark, 29, -13, 3, 26);
  } else if (beacon || b.kind === "station") {
    rect(dark, -16, -14, 32, 32);
    rect("#878779", -14, -12, 28, 22);
    rect("#223337", -10, -9, 20, 13);
    rect(b.open ? green : col, -8, -6, 15, 2);
    for (let i = 0; i < 5; i++) rect("#4a5a55", -10 + 4 * i, 6, 2, 2);
    if (beacon) {
      line(dark, 4, 10, 3, 10, -29);
      circle(b.open ? green : red, 10, -30, 4);
      if (!b.open) ring(amber, 2, 10, -30, 8 + ((t * 14) % 14), 3.8, 5.6);
    }
  } else {
    if (b.kind === "drop") {
      glow("#ff955497", 0, -8, 71);
      for (let i = 0; i < 5; i++)
        circle(
          "#dc53333f",
          i * 6 + Math.sin(i + t) * 5,
          -18 - i * 10,
          9 + i * 2,
        );
    }
    rect("#1217199e", -15, -8, 40, 27);
    rect(dark, -20, -14, 40, 28);
    rect(b.kind === "cache" ? "#525f44" : "#84714b", -18, -12, 36, 23);
    rect("#baae8d", -18, -12, 36, 3);
    rect("#3b402d", -18, 6, 36, 4);
    for (let x of [-14, 10]) {
      rect(dark, x, -13, 4, 26);
      rect("#c4bf9c", x, -3, 4, 4);
    }
    rect(dark, -8, -5, 16, 9);
    rect(col, -6, -3, 12, 4);
    if (b.open) rect(dark, -16, -9, 32, 16);
  }
  if (!b.open) {
    const bob = 2 * Math.sin(t * 3 + b.x);
    const y = (beacon ? -50 : b.kind === "car" ? -33 : -26) + bob;
    poly(dark, -9, y - 6, 9, y - 6, 0, y + 4);
    poly(col, -6, y - 5, 6, y - 5, 0, y + 1);
    const d = dist(b, g.p);
    if (b === g.near || (d > 75 && d <= Math.max(150, g.detect)) || beacon) {
      const below = b.y > g.p.y && Math.abs(b.x - g.p.x) < 86;
      tag(
        I,
        0,
        below ? 44 : y - 14,
        (b === g.near ? "[E] " : "") +
          (beacon ? "LIFT BEACON" : b.table.toUpperCase()),
        col,
      );
    }
  }
  c.restore();
}

function exit(I, q, g) {
  const { x, y, active, name } = q,
    col = active ? green : "#c4c1b1";
  const { circle, ring, line, rect } = I;
  circle(col + "16", x, y, 86);
  ring(col, 2, x, y, 86);
  for (let i = 0; i < 4; i++) {
    ring(col, 5, x, y, 80, i * 1.57 - 0.25, i * 1.57 + 0.25);
    const a = i * 1.57 + 0.785,
      X = x + Math.cos(a) * 86,
      Y = y + Math.sin(a) * 86;
    rect(dark, X - 5, Y - 5, 10, 10);
    circle(col, X, Y, 3);
  }
  if (active) {
    ring(col, 2, x, y, 72, g.time, g.time + 1.4);
    if (g.inside === q)
      ring(
        white,
        5,
        x,
        y,
        60,
        -Math.PI / 2,
        (g.extract / g.duration) * tau - Math.PI / 2,
      );
  }
  line(col + "86", 6, x - 15, y - 15, x, y, x + 15, y - 15);
  line(col + "86", 6, x - 15, y, x, y + 15, x + 15, y);
  tag(
    I,
    x,
    y - 42,
    name.toUpperCase() + (active ? " / OPEN" : " / OFFLINE"),
    col,
  );
}

function effects(c, I, g, visible) {
  const { rect, line, circle, ring, glow, label } = I;
  for (let b of g.bullets) {
    if (!visible(b, 35)) continue;
    const { x, y, vx, vy } = b;
    const col = b.hostile ? red : statusInk[b.status] || "#ffd274";
    line(col, b.hostile ? 4 : 2, x - vx * 0.031, y - vy * 0.031, x, y);
    if (b.hostile || b.blast) {
      circle(dark, x, y, b.blast ? 7 : 5);
      circle(col, x, y, b.blast ? 6 : 4);
    }
    circle(white, x, y, 2.25);
  }
  for (let f of g.fx) {
    if (!visible(f, f.r + 60)) continue;
    const { x, y, kind, r } = f,
      k = f.t / f.life,
      u = 1 - k;
    c.globalAlpha = Math.min(1, k * 1.8);
    switch (kind) {
      case "wave":
        ring(f.color || cyan, 3 * k, x, y, r * (1 - k * k));
        break;
      case "blast":
        if (!g.reduced) glow("#ff7b399f", x, y, r);
        ring(amber, 6 * k, x, y, r * (1 - k * k));
        break;
      case "trail":
        circle("#a4db531c", x, y, r);
        ring("#bdd7689b", 1, x, y, r);
        break;
      case "smoke":
        if (!g.reduced) circle("#cecbb849", x + 8 * u, y - u * 21, 2 + r * u);
        break;
      case "shell":
        line(
          amber,
          2,
          x - u * 23,
          y + 23 * Math.sin(u * 2),
          x - u * 23 + 3,
          y + 23 * Math.sin(u * 2) - 1,
        );
        break;
      case "text":
        label(dark, 13, f.text, x + 1, y - 15 - u * 35);
        label(f.color || white, 13, f.text, x, y - 16 - u * 35);
        break;
      default:
        for (let i = 0; i < 5; i++) {
          const a = i * 2.4 + x,
            z = r * (1 - k * k);
          const X = Math.cos(a) * z,
            Y = Math.sin(a) * z;
          if (kind === "blood")
            circle("#a42a21", x + 2 * X, y + 2 * Y, 3.5 * k);
          else line(amber, 1.5, x + X, y + Y, x + 2 * X, y + 2 * Y);
        }
    }
  }
  c.globalAlpha = 1;
}

let radar, radarWalls;
function navigation(c, I, g, w, h) {
  const { rect, circle, ring, label, poly, line } = I,
    p = g.p;
  const size = Math.min(150, Math.floor(w * 0.18), Math.floor(h * 0.255)),
    s = size / g.size;
  const px = w - size - 22,
    py = h - size - 96;
  const beacon = g.boxes.find((o) => o.kind === "beacon" && !o.open);
  for (let q of beacon ? [...g.exits, beacon] : g.exits) {
    if (!q.active && q !== beacon) continue;
    let x = q.x - p.x,
      y = q.y - p.y;
    const m = Math.max(
      Math.abs(x) / (w / 2 - 61),
      Math.abs(y) / Math.max(60, h / 2 - 123),
    );
    if (m < 1) continue;
    let X = w * 0.5 + x / m,
      Y = h * 0.5 + y / m;
    if (X > px - 34 && Y > py - 32) {
      const k = Math.min((px - 34 - w * 0.5) / x, (py - 32 - h * 0.5) / y);
      if (k > 0) {
        X = w * 0.5 + x * k;
        Y = h * 0.5 + y * k;
      }
    }
    const col = q === beacon ? amber : green;
    c.save();
    c.translate(X, Y);
    c.rotate(Math.atan2(y, x));
    poly(dark, 17, 0, -9, 11, -9, -11);
    poly(col, 12, 0, -6, 7, -3, 0, -6, -7);
    c.restore();
    tag(
      I,
      X,
      Y + 22,
      (q === beacon ? "BCN " : "EX ") + Math.round(Math.hypot(x, y) / 10) + "m",
      col,
      10,
    );
  }
  if (size < 78) return;
  if (radarWalls !== g.walls || radar.width !== size) {
    radarWalls = g.walls;
    const a = canvas(size);
    a.fillStyle = "#0e181bf2";
    a.fillRect(0, 0, size, size);
    a.fillStyle = "#47504a";
    for (const o of g.walls) a.fillRect(o.x * s, o.y * s, o.w * s, o.h * s);
    a.fillStyle = "#ced7b827";
    for (let i = 1; i < 5; i++) {
      a.fillRect((size * i) / 5, 0, 1, size);
      a.fillRect(0, (size * i) / 5, size, 1);
    }
    radar = a.canvas;
  }
  c.save();
  c.translate(px, py);
  rect("#8a9585", -1, -1, size + 2, size + 2);
  c.drawImage(radar, 0, 0);
  for (let h of g.hazards)
    circle((danger[h.kind] || amber) + "64", h.x * s, h.y * s, h.r * s);
  for (let b of g.boxes)
    if (
      !b.open &&
      (b.kind === "beacon" || b.kind === "drop" || dist(b, p) < g.detect)
    )
      rect(amber, b.x * s - 1.5, b.y * s - 1.5, 3, 3);
  for (let e of g.enemies)
    if (e.def.boss || dist(e, p) < 550)
      circle(red, e.x * s, e.y * s, e.def.boss ? 3 : 1.25);
  for (let q of g.exits) {
    const col = q.active ? green : "#b1b2aa";
    ring(col, 1.5, q.x * s, q.y * s, 4);
    if (q.active) circle(col, q.x * s, q.y * s, 2);
  }
  const x = p.x * s,
    y = p.y * s;
  circle(dark, x, y, 4);
  circle(white, x, y, 3);
  line(white, 2, x, y, x + Math.cos(p.angle) * 7, y + Math.sin(p.angle) * 7);
  label(white, 10, "N", size - 8, 11);
  c.restore();
}

function atmosphere(c, I, g, w, h) {
  const t = g.time;
  const gradient = c.createRadialGradient(
    w / 2,
    h / 2,
    24,
    w / 2,
    h / 2,
    Math.max(w, h) * 0.6,
  );
  const low = g.p.hp < g.p.maxHp * 0.28;
  gradient.addColorStop(0, "#0b121300");
  gradient.addColorStop(0.55, g.night ? "#081b385f" : "#0b17160c");
  gradient.addColorStop(
    1,
    low ? "#a01d1c9e" : g.night ? "#051224db" : "#080f147c",
  );
  I.rect(gradient, 0, 0, w, h);
  if (g.storm > 0) I.rect("#947a3944", 0, 0, w, h);
  if (g.reduced) return;
  const count = g.storm > 0 ? 175 : 48;
  for (let i = 0; i < count; i++) {
    const x =
      (((173 * i + t * (g.storm ? 145 : 14) - g.p.x * 0.26) % w) + w) % w;
    const y =
      (((371 * i + t * 15 + Math.sin(i + t) * 14 - g.p.y * 0.26) % h) + h) % h;
    I.line("#ffefc961", 1.2, x, y, x + (g.storm ? 10 : 1), y + 1);
  }
  for (let i = 0; i < 3; i++)
    I.glow(
      "#d9dfcd10",
      ((i * 0.31 + t * 0.017) % 1) * w,
      (0.5 + 0.42 * Math.sin(i * 2 + t * 0.16)) * h,
      300,
    );
}

export function draw(c, g, w, h) {
  const I = ink(c),
    { p } = g;
  const shake = g.reduced ? 0 : g.shake;
  const x = Math.round(p.x - w / 2 + Math.sin(g.time * 113) * shake),
    y = Math.round(p.y - h / 2 + Math.cos(g.time * 91) * shake);
  const visible = (o, r = 60) =>
    o.x >= x - r && o.x <= x + w + r && o.y >= y - r && o.y <= y + h + r;
  c.save();
  c.translate(-x, -y);
  floor(c, g, x, y, w, h);
  for (let o of g.hazards)
    if (visible(o, o.r + 18)) hazard(c, I, o, g.time, g.reduced);
  walls(c, g, x, y, w, h);
  for (let o of g.exits) if (visible(o, 120)) exit(I, o, g);
  for (let o of g.boxes)
    if (
      visible(o, 92) &&
      (o.table !== "hidden" || o.kind === "drop" || dist(o, p) <= g.detect)
    )
      box(c, I, o, g);
  for (let o of g.drops)
    if (visible(o)) {
      const { x, y, kind } = o;
      if (kind === "xp") {
        I.poly("#112126", x, y - 6, x + 5, y, x, y + 6, x - 5, y);
        I.poly(cyan, x, y - 4, x + 3, y, x, y + 4, x - 3, y);
      } else if (kind === "med") {
        I.rect("#8a3631", x - 7, y - 7, 14, 14);
        I.rect(white, x - 5, y - 2, 10, 4);
        I.rect(white, x - 2, y - 5, 4, 10);
      } else {
        I.circle(dark, x, y, 6);
        I.ring(amber, 2, x, y, 3);
      }
    }
  for (let z of g.zones || [])
    if (z.mine && visible(z)) {
      I.circle(dark, z.x, z.y, 8);
      I.ring(amber, 2, z.x, z.y, 5);
    }
  for (let o of g.enemies)
    if (visible(o, o.wind > 0 ? 630 : 76)) enemy(c, I, o, g);
  player(c, I, g);
  effects(c, I, g, visible);
  c.restore();
  c.save();
  atmosphere(c, I, g, w, h);
  navigation(c, I, g, w, h);
  c.restore();
}
