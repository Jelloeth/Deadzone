import { db, start, fresh } from "../src/economy.js";
import { step, raid, tactical } from "../src/raid.js";
import { gain } from "../src/combat.js";
import { random } from "../src/world.js";
import assert from "node:assert/strict";
Math.random = random(626);
let s = start();
s.kit.body = fresh("vest");
let g = raid(s, db.maps[0], {}, 456),
  peak = 0,
  deaths = 0,
  first = null;
let t = performance.now();
while (g.time < 1200) {
  let a = g.time * 0.43;
  let out = step(g, { x: Math.cos(a), y: Math.sin(a), hold: true }, 1 / 45);
  if (g.tactical === 0 && g.enemies.length > 8) tactical(g);
  if (out === "level")
    gain(
      g,
      g.offers.find(
        (o) =>
          o.mods.damage ||
          o.mods.regen ||
          o.mods.pierce ||
          o.mods.rate ||
          o.mods.armor,
      ) || g.offers[0],
    );
  if (out === "death") {
    first ??= g.time;
    deaths++;
    g.p.hp = g.p.maxHp;
    g.p.inv = 2;
  }
  peak = Math.max(peak, g.enemies.length);
  assert.ok(
    Number.isFinite(g.p.hp) &&
      Number.isFinite(g.p.x) &&
      g.enemies.every((e) => Number.isFinite(e.hp)),
  );
}
console.log({
  seconds: g.time,
  peak,
  deaths,
  first,
  kills: g.kills,
  level: g.level,
  simulationMs: performance.now() - t,
});
