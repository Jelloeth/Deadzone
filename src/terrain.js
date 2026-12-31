import { canvas, ink, random, tau, bone, amber, dark } from "./ink.js";

// Geometry repeats on 420px service blocks. Bake surface wear and shadows once.
let cache = new Map(),
  lastKey = "";
function bake(key, make) {
  if (!cache.has(key)) cache.set(key, make());
  return cache.get(key);
}
function block(map, id) {
  const c = canvas(420),
    rng = random(id);
  const { rect, circle, poly, line, ring, label, glow, grain } = ink(c),
    layout = map.layout;
  const wild = layout === "forest",
    paint = "#d3b47862",
    white = "#f5ecce50",
    black = "#0b12133e";
  rect(map.color, 0, 0, 420, 420);
  if (!wild) {
    const road = layout === "town" ? "#11191a69" : "#11161238";
    rect(road, 0, 0, 420, 420);
    rect(map.color, 49, 49, 322, 322);
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 8; j++) {
        const x = 49 + i * 40,
          y = 49 + j * 40;
        rect(black, x, y, 40, 40);
        rect(map.color, x + 1, y + 1, 39, 39);
        rect(rng() < 0.5 ? "#12141713" : "#fff8db0d", x + 1, y + 1, 39, 39);
      }
    for (let i = 0; i < 4; i++) {
      c.save();
      c.translate(210, 210);
      c.rotate((i * Math.PI) / 2);
      c.translate(-210, -210);
      // Corner cut paint, concrete edging and rain gutters.
      line(white, 1.6, 35, 78, 35, 344);
      line(paint, 3, 57, 126, 57, 57, 134, 57);
      line(black, 5, 47, 54, 47, 364);
      line("#fffbe225", 1.5, 50, 57, 50, 361);
      for (let y = 65; y < 357; y += 32) rect(paint, -1.5, y, 3, 15);
      rect("#171c1c", 37, 274, 9, 30);
      for (let y = 275; y < 303; y += 4) rect("#494b45", 37, y, 9, 1.5);
      if (i === 0 && layout !== "town") {
        for (let y = 71; y < 180; y += 15)
          poly(paint, 60, y, 68, y + 7, 68, y + 13, 60, y + 6);
      }
      if (i === 2 && layout === "town") {
        for (let x = -34; x < 34; x += 10) rect(white, x, 60, 6, 23);
      }
      if (i === 1 && layout === "base")
        for (let j = 0; j < 3; j++)
          line(white, 2, 70, 76 + 98 * j, 198, 76 + 98 * j);
      c.restore();
    }
    if (layout === "factory") {
      for (let x of [391, 407]) {
        rect(black, x - 2, 0, 5, 420);
        rect("#b798794a", x - 1, 0, 2, 420);
      }
      for (let y = 3; y < 420; y += 14) rect(black, 383, y, 31, 4);
    }
    // Worn directional stencils.
    if (rng() < 0.72) {
      c.save();
      c.translate(19, 145);
      c.rotate(-Math.PI / 2);
      poly(white, -28, -2, -5, -2, -5, -6, 6, 0, -5, 6, -5, 2, -28, 2);
      label(white, 13, "S-" + (12 + Math.floor(rng() * 60)), 26, 5);
      c.restore();
    }
    for (let n = 0; n < 18; n++) {
      let x = rng() * 420,
        y = rng() * 420;
      for (let j = 0; j < 9; j++) {
        const xx = x + rng() * 14 - 3,
          yy = y + rng() * 21 - 12;
        line(black, 1, x, y, xx, yy);
        x = xx;
        y = yy;
      }
    }
  } else {
    for (let i = 0; i < 100; i++) {
      glow(
        rng() < 0.5 ? "#121c18a0" : "#8b8a5145",
        rng() * 420,
        rng() * 420,
        15 + rng() * 96,
      );
    }
    for (let x of [15, 393])
      for (let y = 0; y < 420; y += 2)
        rect("#92774c36", x + Math.sin(y / 90) * 5, y, rng() * 8 + 5, 2);
  }
  for (let j = 0; j < 40; j++) {
    const x = 52 + rng() * 320,
      y = 55 + rng() * 310;
    glow(rng() < 0.22 ? "#784c2840" : "#1814134a", x, y, 12 + rng() * 74);
  }
  for (let i = 0; i < (wild ? 180 : 36); i++) {
    const x = rng() * 420,
      y = rng() * 420;
    const grass =
      wild || (x > 34 && x < 386 && y > 40 && y < 380 && rng() < 0.4);
    const tint = rng() < 0.5 ? "#85744f83" : "#74784f86";
    for (let j = 0; j < 16; j++) {
      const a = x + rng() * 20,
        b = y + rng() * 15;
      if (grass) {
        line(black, 2, a, b, a + rng() * 6, b + 3);
        line(tint, 1.5, a, b, a + rng() * 6 - 3, b - rng() * 6);
      } else {
        rect(black, a, b, 2 + rng() * 4, 3);
        rect(
          rng() < 0.15 ? "#aea28a88" : "#5c55529d",
          a,
          b,
          2 + rng() * 3,
          1.8,
        );
      }
    }
  }
  if (!wild && rng() < 0.7) {
    const x = 18 + rng() * 15,
      y = 216;
    circle(black, x, y, 12);
    ring("#81807191", 1.3, x, y, 11);
    ring(black, 2, x, y, 8);
    for (let j = -5; j <= 5; j += 3) rect(black, x - 6, y + j, 12, 1);
  }
  if (rng() < 0.4) {
    const x = 48 + rng() * 300,
      y = 332;
    for (let i = 0; i < 50; i++)
      circle(
        "#4419157a",
        x + (rng() - 0.5) * i,
        y + (rng() - 0.5) * i,
        rng() * 3,
      );
  }
  grain(rng, 420, 420, 0.22);
  return c.canvas;
}

function structure({ kind, w, h }, layout, key) {
  const c = canvas(w + 66, h + 68),
    rng = random(key);
  const { rect, circle, poly, line, ring, label, grain } = ink(c);
  const shadow = "#070a0cb0",
    bright = "#e9e3ce5a",
    black = "#11181ac9",
    rust = "#784633",
    steel = "#636963";
  c.translate(18, 18);
  if (kind === "tree") {
    const r = w * 0.67;
    circle(shadow, w * 0.5 + 11, h * 0.5 + 16, r * 1.04);
    circle("#151b13", w / 2, h / 2, r);
    for (let i = 0; i < 50; i++) {
      const a = i * 2.4,
        d = r * (1 - i / 56),
        x = w / 2 + Math.cos(a) * d - i * 0.08,
        y = h / 2 + Math.sin(a) * d - i * 0.12;
      const col = ["#202b21", "#2c392a", "#394532", "#48533e", "#566042"][
        Math.floor(i / 10)
      ];
      circle(col, x, y, 5 + rng() * 5);
      for (let j = 0; j < 6; j++) {
        const t = rng() * tau;
        line(
          rng() < 0.5 ? "#8c966147" : "#12181848",
          2,
          x,
          y,
          x + Math.cos(t) * 7,
          y + Math.sin(t) * 7,
        );
      }
    }
    return c.canvas;
  }
  const box = (x, y, b, a, col) => {
    rect(black, x - 1, y - 1, b + 2, a + 2);
    rect(col, x, y, b, a);
    rect(bright, x, y, b, 2);
    rect(bright, x, y, 1, a);
    rect("#0c141566", x, y + a - 3, b, 3);
    rect("#0c141533", x + b - 3, y, 3, a);
  };
  function rivets(x, y, b, n = 12) {
    for (let i = 3; i < b; i += n) {
      circle(black, x + i, y, 1.5);
      circle(bright, x + i, y - 0.5, 1);
    }
  }
  function fan(x, y) {
    box(x - 11, y - 11, 22, 22, steel);
    circle(black, x, y, 9);
    for (let i = 0; i < 4; i++) {
      c.save();
      c.translate(x, y);
      c.rotate((i * Math.PI) / 2);
      poly(steel, 0, 0, 4, -6, 0, -7, -2, -6);
      c.restore();
    }
    ring(bright, 1, x, y, 6);
    circle(bone, x, y, 1.7);
  }
  const depth = kind === "building" ? 22 : kind === "bunker" ? 13 : 8;
  poly(
    shadow,
    0,
    0,
    w,
    0,
    w + depth,
    h * 0.01 + depth * 1.3,
    w + depth,
    h + depth * 1.3,
    depth,
    h + depth * 1.3,
    0,
    h,
  );
  if (kind === "tank") {
    const R = w / 2;
    box(0, 0, w, h, "#504f47");
    circle(black, R + 5, R + 5, R);
    circle(rng() < 0.5 ? "#8c795e" : steel, R, R, R);
    ring("#46372a", 4, R, R, R - 6);
    ring(bright, 2, R, R, R - 2);
    for (let i = 0; i < 24; i++) {
      let a = (i * tau) / 24;
      circle(
        bright,
        R + Math.cos(a) * (R - 6),
        R + Math.sin(a) * (R - 6),
        1.35,
      );
    }
    for (let i = -2; i <= 2; i++)
      rect("#281d1a40", R + (i * R) / 4, 11, 1, h - 22);
    ring("#151a19a0", 2, R, R, R * 0.4);
    circle(steel, R, R, R * 0.36);
    ring(bright, 2, R, R, R * 0.34);
    fan(R, R);
    line(black, 10, R, R + 10, R, h - 6, w, h - 6);
    line(rust, 7, R, R + 10, R, h - 6, w, h - 6);
    line(bright, 1.3, R - 2, R + 11, R - 2, h - 8, w, h - 8);
  } else if (kind === "crate") {
    box(0, 0, w, h, "#6f5940");
    for (let i = 4; i < h - 3; i += 7) rect("#372c2678", 3, i, w - 6, 1.5);
    line(black, 10, 5, 5, w - 5, h - 5);
    line("#947954", 7, 4, 4, w - 4, h - 4);
    for (let x of [4, w - 11]) box(x, 1, 7, h - 2, steel);
    rect("#d0ba90", 16, h - 21, 15, 11);
    rect(black, 18, h - 19, 11, 2);
    rivets(0, 3, w);
    rivets(0, h - 3, w);
  } else if (kind === "car") {
    let col = layout === "base" ? "#565d46" : rng() < 0.45 ? rust : "#76796c";
    box(2, 0, w - 4, h, col);
    box(0, 4, w, 5, steel);
    box(0, h - 8, w, 6, steel);
    for (let x of [4, w - 13]) {
      rect("#e9d6a9", x, 1, 9, 3);
      rect("#ad4a31", x, h - 4, 9, 3);
      for (let y of [13, h - 22]) rect(black, x - 3, y, 10, 14);
    }
    box(8, 6, w - 16, 17, col);
    poly("#1b2827", 7, 25, w - 7, 25, w - 12, 39, 12, 39);
    poly("#415453", 9, 26, w - 9, 26, 11, 30);
    line(bright, 1, 12, 31, 19, 35, 21, 32, 23, 38);
    box(8, 40, w - 16, h - 52, layout === "base" ? "#444938" : col);
    if (layout === "base")
      for (let i = 46; i < h - 12; i += 10) rect(black, 8, i, w - 16, 2);
    else rect(black, 10, h - 21, w - 20, 8);
    for (let i = 0; i < 16; i++)
      circle(
        "#2b1c1378",
        rng() * (w - 14) + 7,
        9 + rng() * (h - 18),
        rng() * 5,
      );
  } else {
    const lab = layout === "lab",
      bunker = kind === "bunker";
    const surface = bunker
      ? "#565951"
      : lab
        ? "#838a85"
        : ["#75645a", "#5c6766", "#777064", "#735042"][Math.floor(rng() * 4)];
    box(0, 0, w, h, "#41443e");
    box(4, 4, w - 8, h - 13, surface);
    if (!bunker) {
      for (let i = 9; i < w - 6; i += lab ? 15 : 6) {
        rect("#25211a50", i, 5, 2, h - 15);
        rect("#fff7cf1b", i + 2, 5, 1, h - 15);
      }
      for (let i = 12; i < h - 14; i += 40) rivets(4, i, w - 8);
      if (layout === "factory") {
        for (let i = 0; i < 4; i++) {
          box(12 + 61 * i, 18, 48, 30, "#323f41");
          for (let j = 0; j < 4; j++)
            rect("#96abb02b", 15 + 61 * i + j * 11, 22, 8, 19);
        }
        rect(black, 5, 64, w - 10, 6);
        rect(bright, 5, 63, w - 10, 2);
      }
    } else {
      for (let x = 10; x < w - 15; x += 18) rect("#1017182e", x, 9, 2, h - 22);
      for (let y = 20; y < h - 20; y += 27) rect("#10171833", 5, y, w - 10, 1);
      rect(black, 12, h - 20, w - 24, 8);
      for (let i = 16; i < w - 20; i += 21) rect(steel, i, h - 20, 5, 8);
    }
    if (h >= 90 && w >= 90)
      label(
        "#e6deba6b",
        24,
        Math.floor(10 + rng() * 87).toString(),
        30,
        h - 23,
      );
    if (w > 60) {
      box(w - 47, h - 52, 38, 34, steel);
      fan(w - 33, h - 36);
      for (let i = 0; i < 7; i++) rect(black, w - 20, h - 46 + i * 3, 7, 2);
      line(black, 8, w - 27, h - 53, w - 27, 13, w - 5, 13);
      line(steel, 5, w - 27, h - 50, w - 27, 13, w - 5, 13);
      line(bright, 1, w - 29, h - 52, w - 29, 11, w - 5, 11);
    }
    rect(black, 0, h - 10, w, 10);
    for (let i = 0; i < Math.min(w - 8, 46); i += 10)
      poly("#b58d41", i, h - 8, i + 5, h - 8, i + 10, h - 2, i + 5, h - 2);
    rect(bright, 0, 0, w, 2);
    if (lab) rect("#a8e1df", w - 42, h - 7, 36, 3);
  }
  for (let j = 0; j < w * h * 0.003; j++) {
    const x = rng() * w,
      y = rng() * h;
    rect("#402e2260", x, y, rng() * 4, Math.min(h - y, rng() * 14));
  }
  grain(rng, w, h, 0.15);
  return c.canvas;
}

export function floor(c, g, x, y, w, h) {
  const key = g.map.layout + g.map.color + g.seed;
  if (lastKey !== key) {
    cache.clear();
    lastKey = key;
  }
  c.fillStyle = "#121615";
  c.fillRect(x - 15, y - 15, w + 30, h + 30);
  for (
    let i = Math.max(0, Math.floor((x - 20) / 420));
    i * 420 < Math.min(g.size, x + w + 20);
    i++
  )
    for (
      let j = Math.max(0, Math.floor((y - 20) / 420));
      j * 420 < Math.min(g.size, y + h + 20);
      j++
    ) {
      const variant = key + ((i * 5 + j * 3) % 7);
      c.drawImage(
        bake(variant, () => block(g.map, variant)),
        i * 420,
        j * 420,
      );
    }
  c.save();
  c.lineWidth = 6;
  c.strokeStyle = "#ffb045a1";
  c.setLineDash([8, 6]);
  c.strokeRect(2, 2, g.size - 4, g.size - 4);
  c.restore();
}
export function walls(c, g, x, y, w, h) {
  for (let o of g.walls) {
    if (
      o.x + o.w < x - 48 ||
      o.y + o.h < y - 48 ||
      o.x > x + w + 32 ||
      o.y > y + h + 32
    )
      continue;
    const key =
      o.kind +
      o.w +
      "x" +
      o.h +
      "v" +
      (Math.floor(o.x * 0.17 + o.y * 0.41) % 6);
    c.drawImage(
      bake(key, () => structure(o, g.map.layout, key)),
      Math.round(o.x) - 18,
      Math.round(o.y) - 18,
    );
  }
}
