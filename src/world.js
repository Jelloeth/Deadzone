import { clamp, pick } from "./economy.js";
export function random(seed) {
  return () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}
export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const angle = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
export const offset = (a, d, t) => ({
  x: a.x + d * Math.cos(t),
  y: a.y + d * Math.sin(t),
});
export const key = (x, y) => Math.floor(x / 120) + Math.floor(y / 120) * 100;
export function grid(list, pad = 0) {
  const cells = new Map();
  for (let o of list)
    for (
      let i = Math.floor((o.x - pad) / 120);
      i <= Math.floor((o.x + (o.w || 0) + pad) / 120);
      i++
    )
      for (
        let j = Math.floor((o.y - pad) / 120);
        j <= Math.floor((o.y + (o.h || 0) + pad) / 120);
        j++
      ) {
        let k = i + j * 100;
        if (!cells.has(k)) cells.set(k, []);
        cells.get(k).push(o);
      }
  return cells;
}
export function near(cells, p, r, fn) {
  for (
    let i = Math.floor((p.x - r) / 120);
    i <= Math.floor((p.x + r) / 120);
    i++
  )
    for (
      let j = Math.floor((p.y - r) / 120);
      j <= Math.floor((p.y + r) / 120);
      j++
    ) {
      let arr = cells.get(i + j * 100);
      if (arr) for (let o of arr) fn(o);
    }
}
export function blocked(g, x, y, r = 0) {
  return (
    x < r ||
    y < r ||
    x > g.size - r ||
    y > g.size - r ||
    g.solid
      .get(key(x, y))
      ?.some(
        (o) =>
          x > o.x - r && x < o.x + o.w + r && y > o.y - r && y < o.y + o.h + r,
      )
  );
}
export function clear(g, a, b) {
  let n = Math.ceil(dist(a, b) / 14);
  for (let i = 1; i < n; i++)
    if (blocked(g, a.x + ((b.x - a.x) * i) / n, a.y + ((b.y - a.y) * i) / n))
      return false;
  return true;
}
export function move(g, p, dx, dy, r) {
  let x = clamp(p.x + dx, r, g.size - r),
    y = clamp(p.y + dy, r, g.size - r);
  if (!blocked(g, x, p.y, r)) p.x = x;
  if (!blocked(g, p.x, y, r)) p.y = y;
}
export function world(map, seed) {
  const r = random(seed),
    walls = [],
    boxes = [],
    hazards = [],
    size = 4200;
  const exits = [
    { x: 870, y: 2100, name: "West gate", active: false },
    { x: 3300, y: 1680, name: "Rail lift", active: false },
    { x: 2100, y: 420, name: "North pier", active: false },
  ];
  for (let i = 0; i < 10; i++)
    for (let j = 0; j < 10; j++) {
      let x = i * 420 + 76,
        y = j * 420 + 76;
      const wall = (a, b, w, h, kind) =>
        walls.push({ x: x + a, y: y + b, w, h, kind });
      const first = walls.length;
      let landmark = r();
      if (landmark < 0.09) {
        wall(0, 0, 90, 80, "bunker");
        wall(177, 158, 83, 65, "crate");
        wall(8, 155, 48, 82, "car");
        boxes.push({
          x: x + 124,
          y: y + 130,
          kind: "station",
          table: pick(map.tables, r),
          open: false,
        });
      } else if (landmark < 0.17) {
        for (let n = 0; n < 3; n++) wall(80 * n, 70 + r() * 65, 52, 82, "car");
        boxes.push({
          x: x + 236,
          y: y + 47,
          kind: "car",
          table: "military",
          open: false,
        });
      } else
        switch (map.layout) {
          case "forest":
            for (let k = 0; k < 9; k++)
              wall(r() * 230, r() * 220, 32, 40, "tree");
            if (r() < 0.2) wall(80, 110, 100, 68, "bunker");
            break;
          case "town":
            wall(0, 0, 120, 190, "building");
            wall(164, 0, 102, 118, "building");
            wall(184, 192, 54, 77, "car");
            break;
          case "lab":
            wall(0, 0, 260, 68, "building");
            wall(0, 68, 68, 186, "bunker");
            wall(190, 180, 65, 65, "tank");
            break;
          case "base":
            wall(0, 0, 204, 92, "bunker");
            for (let k = 0; k < 3; k++) wall(k * 98, 150, 56, 102, "car");
            break;
          default:
            if (r() < 0.6) wall(0, 0, 257, 135, "building");
            else for (let k = 0; k < 2; k++) wall(k * 142, 0, 115, 115, "tank");
            wall(r() * 162, 194, 74, 60, "crate");
        }
      const flipX = r() < 0.5,
        flipY = r() < 0.5;
      for (let k = first; k < walls.length; k++) {
        let o = walls[k];
        if (landmark < 0.17) continue;
        if (flipX) o.x = x + 270 - (o.x - x) - o.w;
        if (flipY) o.y = y + 270 - (o.y - y) - o.h;
      }
      if (r() < 0.87) {
        let table = pick(map.tables, r);
        boxes.push({
          x: x + r() * 260,
          y: y + 308,
          table,
          kind:
            table === "research"
              ? "station"
              : pick(["crate", "car", "cache", "corpse"], r),
          open: false,
        });
      }
      if (r() < 0.37 && Math.hypot(x - 2100, y - 2100) > 550) {
        hazards.push({
          x: x + 130,
          y: y + 304,
          r: 68 + r() * 56,
          kind: pick(map.hazards, r),
        });
        boxes.push({
          x: x + 150,
          y: y + 325,
          kind: "cache",
          table: "hidden",
          open: false,
          hot: true,
        });
      }
    }
  boxes.push(
    { x: 2195, y: 2100, kind: "crate", table: "industrial", open: false },
    { x: 2940, y: 2100, kind: "beacon", open: false, table: "military" },
  );
  return {
    map,
    size,
    walls,
    boxes,
    hazards,
    seed,
    solid: grid(walls, 70),
    exits,
  };
}
// Shared shortest-path field around cover, refreshed when the player changes cells.
export function direction(g, e) {
  const cell = (o) => Math.floor(o.x / 40) + Math.floor(o.y / 40) * 105;
  const point = (k) => ({
    x: (k % 105) * 40 + 20,
    y: Math.floor(k / 105) * 40 + 20,
  });
  let start = cell(g.p);
  if (g.source !== start) {
    g.source = start;
    let flow = (g.flow = new Int32Array(11025).fill(-1)),
      q = [start];
    flow[start] = start;
    for (let i = 0; i < q.length; i++) {
      let k = q[i];
      for (let j of [k + 1, k - 1, k + 105, k - 105]) {
        if (flow[j] !== -1 || Math.abs((k % 105) - (j % 105)) > 1) continue;
        let p = point(j);
        if (!blocked(g, p.x, p.y, 17)) {
          flow[j] = k;
          q.push(j);
        }
      }
    }
  }
  let k = g.flow[cell(e)];
  return k >= 0 ? angle(e, point(k)) : angle(e, g.p);
}
