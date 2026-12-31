import {
  canvas,
  ink,
  random,
  tau,
  bone,
  amber,
  dark,
  red,
  green,
} from "./ink.js";
const sprites = new Map();
export const statusInk = {
  burn: "#ff964a",
  poison: "#bddd6f",
  bleed: "#f66152",
  shock: "#84d7fb",
};

// Rotate sprites around the center of mass. The barrel points along local +X.
function sprite(def, pose, hero = false, flash = false) {
  const k = [
    def.id,
    def.color,
    def.behavior,
    def.faction,
    def.radius,
    def.group,
    pose,
    hero,
    flash,
  ].join("/");
  if (sprites.has(k)) return sprites.get(k);
  const c = canvas(108),
    { rect, line, circle, ring, poly } = ink(c);
  c.translate(54, 54);
  c.scale(2, 2);
  const base = hero ? "#c4b586" : def.color,
    b = def.behavior,
    rng = random(def.id);
  const pale = "#fff6de97",
    deep = "#1d2121",
    shade = "#13131883",
    steel = "#84918c",
    clot = "#802d28";
  c.lineJoin = "round";
  c.lineCap = "round";
  if (hero || def.faction === "human") {
    // Boots, chest harness, heavy pack, radio.
    for (let d of [-1, 1]) {
      rect(dark, -6 + d * pose * 4, d * 5 - 3, 13, 6);
      rect("#565649", -4 + d * pose * 4, d * 5 - 2, 8, 4);
    }
    rect(dark, -10, -11, 17, 22);
    rect(base, -9, -10, 15, 20);
    rect(shade, -8, -10, 7, 19);
    rect(deep, -14, -8, 6, 16);
    rect("#706c50", -13, -7, 4, 14);
    rect(base, -13, -7, 2, 9);
    line(dark, 1, -9, -6, -18, -8);
    for (let d of [-1, 1]) {
      const t = d === 1 ? 9 : 14;
      line(dark, 7, -2, d * 10, t - 5, d * 9, t, d + 1);
      line(base, 4, -2, d * 10, t - 5, d * 9, t, d + 1);
      circle(deep, 0, d * 10, 5.5);
      circle(base, 0, d * 10, 4.4);
      rect(hero ? amber : red, 0, d * 10 - 3, 2, 6);
      circle(deep, t, d + 1, 3.2);
    }
    if (b === "shield") {
      poly(dark, 9, -14, 18, -11, 18, 11, 9, 14);
      rect(steel, 11, -11, 5, 22);
      rect(deep, 12, -6, 4, 12);
      rect(red, 13, -4, 1, 8);
    } else if (b === "rush" || def.group === "melee") {
      line(deep, 3, 10, 7, 22, -8);
      line(bone, 3, 14, 2, 22, -8);
    } else {
      const muzzle = def.group === "pistol" ? 19 : b === "snipe" ? 26 : 24;
      rect(dark, 5, -2, muzzle - 4, 5);
      rect(steel, 7, -1, muzzle - 6, 1.4);
      rect(deep, 9, -3, 7, 6);
      rect("#a59d84", 11, -2, 4, 2);
      rect("#444644", muzzle - 2, -2, 3, 5);
      rect(bone, muzzle - 2, -2, 2, 1);
    }
    circle(dark, 0, 0, 8.6);
    circle(base, -0.5, 0, 7.4);
    ring(shade, 2.4, 0, 0, 6, -1.6, 1.8);
    ring(pale, 1.3, -0.5, 0, 6, 3.3, 4.9);
    rect(shade, -4, -4, 6, 8);
    rect(base, -3, -3, 5, 6);
    rect(deep, 4, -6, 4, 12);
    rect(hero ? green : "#fb795c", 6, -4, 1.4, 8);
    rect(steel, -2, -8, 4, 2);
    rect(deep, -2, 6, 4, 2);
    if (hero) {
      rect(bone, -6, -2, 2, 4);
      rect(amber, -11, -2, 2, 4);
    }
  } else if (def.faction === "mutant") {
    const dog = b === "pack" || b === "charge",
      shell = b === "tank",
      spore = b === "regen" || b === "spit";
    const skin = spore ? "#c2d37d" : "#cf9d79";
    if (dog) {
      line(deep, 4, -9, 0, -18, pose * 4, -23, -2);
      line(base, 2, -9, 0, -18, pose * 4, -23, -2);
    }
    for (let d of [-1, 1]) {
      const u = pose * d * 2,
        v = dog ? 8 : 11;
      line(dark, 5, -4, d * 4, -10, d * v * 0.7, -12 - u, d * v);
      line(base, 3, -4, d * 4, -10, d * v * 0.7, -12 - u, d * v);
      line(dark, shell ? 8 : 6, 1, d * 6, 5 + u, d * v, 12 + u, d * (v - 1));
      line(base, shell ? 6 : 4, 1, d * 6, 5 + u, d * v, 12 + u, d * (v - 1));
      if (b === "swarm" || b === "burrow") {
        line(deep, 4, -2, d * 6, -5, d * 14, 0, d * 17);
        line(base, 2, -2, d * 6, -5, d * 14, 0, d * 17);
      }
      for (let i = 0; i < 3; i++)
        line(bone, 1, 10 + u, d * (v - 2 + i), 15 + u, d * (v - 4 + i));
    }
    const body = dog ? 8 : shell ? 12 : 10;
    circle(dark, -2, 0, body + 1);
    circle(base, -2, 0, body);
    for (let i = 0; i < 8; i++) {
      const x = rng() * 11 - 8,
        y = rng() * 10 - 5;
      circle(shade, x, y, 2 + rng() * 2);
      circle(spore ? skin : base, x - 0.8, y - 0.9, 1 + rng() * 1.4);
    }
    line(clot, 3, -11, 0, 5, 0);
    for (let i = 0; i < 5; i++) {
      const x = 2 - i * 3;
      if (shell) poly(shade, x, -8, x - 5, -5, x - 5, 5, x, 8);
      line(skin, 1.1, x, 2, x - 2, 6);
      line(skin, 1.1, x, -2, x - 2, -6);
    }
    circle(deep, 7, 0, 6);
    circle(skin, 7, -0.5, 5);
    circle(clot, 11, 0, 3);
    if (dog) rect(deep, 11, -2, 6, 4);
    for (let d of [-1, 1]) {
      if (b === "charge") line(bone, 2, 6, d * 4, 9, d * 10, 17, d * 12);
      circle(deep, 9, d * 3, 2.5);
      circle("#ff5039", 9.5, d * 3, 1.45);
      line(bone, 1, 11, d * 2, 14, d * 1.5);
    }
  } else {
    for (let i = 0; i < 8; i++) {
      c.rotate(Math.PI / 4);
      const a = 10 + rng() * 9 + pose;
      poly(deep, 0, 0, 7, -4, a, pose * 2, 7, 4);
      poly(base, 4, 0, 9, -2, a, pose * 2, 8, 2);
    }
    circle(deep, 0, 0, 10);
    ring(base, 1, 0, 0, 9);
    circle(base, 0, 0, 5);
    circle(bone, 0, 0, 3);
    if (b === "distort") ring(base, 1, 0, 0, 15);
  }
  if (flash) {
    c.globalCompositeOperation = "source-atop";
    rect("#fffde0b8", -27, -27, 54, 54);
  }
  sprites.set(k, c.canvas);
  return c.canvas;
}

export function enemy(c, I, e, g) {
  const { line, rect, circle, ring, label } = I,
    { x, y, def: d } = e,
    r = d.radius,
    t = g.time;
  const pose = Math.round(Math.sin(t * 13 + e.phase)),
    a = e.wind > 0 ? e.aim : e.angle;
  c.save();
  c.translate(x, y);
  circle("#03060591", 4, 6, r);
  if (e.elite || d.boss) {
    ring(amber, 1.5, 0, 0, r + 5);
    for (let i = 0; i < 4; i++)
      ring(bone, 3, 0, 0, r + 7, t + i * 1.57, t + i * 1.57 + 0.34);
  }
  if (d.faction === "anomaly") ring(d.color, 1, 0, 0, r + 4 + pose);
  if (e.wind > 0) {
    const pattern = e.special ? d.boss : "";
    const reach =
      pattern === "quake" ? 245 : pattern === "brood" ? 80 : d.range + 22;
    if (
      (!pattern && d.range < 80) ||
      pattern === "quake" ||
      pattern === "brood"
    ) {
      circle("#fd493521", 0, 0, reach);
      ring(red, 2, 0, 0, reach);
    } else {
      c.save();
      c.rotate(e.aim);
      const n =
        pattern === "nova" || pattern === "salvo"
          ? 18
          : d.behavior === "flank"
            ? 5
            : 1;
      for (let j = 0; j < n; j++) {
        const angle =
          pattern === "nova"
            ? j * 0.35
            : pattern === "salvo"
              ? (j - 9) * 0.08
              : (j - Math.floor(n / 2)) * 0.12;
        const distance = pattern ? 610 : reach + 95;
        const X = distance * Math.cos(angle),
          Y = distance * Math.sin(angle);
        if (pattern === "beam") line("#ff563b42", 52, 0, 0, X, Y);
        line(
          n === 1 ? red : "#fe7f6985",
          pattern === "beam" ? 4 : 1,
          0,
          0,
          X,
          Y,
        );
      }
      c.restore();
    }
    ring(red, 2, 0, 0, r + 3);
  }
  c.save();
  c.rotate(a);
  c.drawImage(
    sprite(d, pose, false, !g.reduced && e.flash > 0),
    -r * 2,
    -r * 2,
    r * 4,
    r * 4,
  );
  c.restore();
  let z = 0;
  for (const k in e.status)
    if (e.status[k] > 0)
      circle(statusInk[k] || bone, -r / 2 + z++ * 5, -r - 5, 2);
  if (e.hp < e.maxHp || e.elite || d.boss) {
    const w = d.boss ? 120 : 2 * r;
    const y = -r - 11;
    rect(dark, -w / 2 - 1, y - 1, w + 2, d.boss ? 7 : 5);
    rect(
      e.elite ? amber : red,
      -w / 2,
      y,
      w * Math.max(0, e.hp / e.maxHp),
      d.boss ? 5 : 3,
    );
    if (d.boss) {
      rect(dark, -70, y - 19, 140, 17);
      label(bone, 11, d.name.toUpperCase(), 0, y - 7);
    }
  }
  c.restore();
}

export function player(c, I, g) {
  const { line, rect, circle, ring, glow, poly } = I,
    p = g.p,
    t = g.time;
  const pose = p.moving ? Math.round(Math.sin(t * (p.sprinting ? 24 : 16))) : 0;
  c.save();
  c.translate(p.x, p.y);
  circle("#040606a8", 5, 6, 18);
  ring("#121717af", 4, 0, 0, 22);
  ring(p.inv > 0 || p.shield > 0 ? green : bone, 1.6, 0, 0, 22);
  if (g.reload > 0)
    ring(
      amber,
      3,
      0,
      0,
      25,
      -1.57,
      -1.57 + tau * Math.min(1, g.reload / p.weapon.reload),
    );
  if (g.m?.drone) {
    const x = Math.cos(t * 2) * 42,
      y = Math.sin(t * 2) * 42;
    for (let i of [-1, 1])
      for (let j of [-1, 1]) circle(dark, x + i * 4, y + j * 4, 3);
    rect(steelColor, x - 4, y - 4, 8, 8);
    rect(green, x - 2, y - 2, 4, 4);
  }
  c.rotate(p.angle);
  poly(bone, 27, -5, 34, 0, 27, 5);
  c.drawImage(sprite(p.weapon, pose, true), -34, -34, 68, 68);
  if (p.flash > 0 && p.weapon.group !== "melee") {
    const x = p.weapon.group === "pistol" ? 24 : 31;
    if (!g.reduced) {
      glow("#ffbd427d", x, 0, 46);
      poly(
        amber,
        x,
        -3,
        x + 12,
        -8,
        x + 9,
        -3,
        x + 24,
        0,
        x + 8,
        3,
        x + 10,
        7,
        x,
        3,
      );
    }
    circle("#fff8c6", x + 4, 0, 4);
  }
  c.restore();
}
const steelColor = "#6e817f";
