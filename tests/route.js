import { db, start, fresh } from "../src/economy.js";
import { step, raid, tactical } from "../src/raid.js";
import { gain } from "../src/combat.js";
import { random } from "../src/world.js";
for (let id of process.argv.length > 2
  ? process.argv.slice(2)
  : ["ak47", "pump", "cedar", "tube", "border", "arc"]) {
  Math.random = random(515);
  let s = start();
  s.kit.primary = fresh(id);
  s.kit.body = fresh("vest");
  if (process.env.VETERAN) {
    for (let [key, gear] of Object.entries({
      head: "steel",
      body: "plate",
      rig: "chest",
      boots: "spring",
      artifact: "shard",
      utility: "kit",
    }))
      s.kit[key] = fresh(gear);
    s.built = [2, 4, 5, 7];
  }
  let g = raid(s, db.maps[0], {}, 456);
  let out;
  while (g.time < 905) {
    let a = g.time * 0.43;
    let x = 2100 + 175 * Math.cos(a) - g.p.x,
      y = 2100 + 175 * Math.sin(a) - g.p.y;
    out = step(g, { x, y, hold: true }, 1 / 40);
    if (g.tactical === 0 && g.enemies.length > 6) tactical(g);
    if (out === "level")
      gain(
        g,
        g.offers.find(
          (o) => o.mods.regen || o.mods.aura || o.mods.drone || o.mods.armor,
        ) || g.offers[0],
      );
    if (out === "death") break;
  }
  console.log(id, Math.floor(g.time), g.kills, g.level, g.rad, g.p.x, g.p.y);
}
