import test from "node:test";
import assert from "node:assert/strict";
import {
  db,
  D,
  start,
  finish,
  trade,
  price,
  repair,
  roll,
  insert,
  eligible,
  register,
  weight,
  value,
  fresh,
  loot,
} from "../src/economy.js";
import { db as catalog, validate } from "../src/content/index.js";
import { raid, step, search, take } from "../src/raid.js";
import { blocked, direction, dist, random } from "../src/world.js";
import { gain, spawn, configure } from "../src/combat.js";
const idle = { x: 0, y: 0 },
  dt = 1 / 45;
test("catalog roundtrip and missing or invalid resources", () => {
  let copy = () => JSON.parse(JSON.stringify(db));
  assert.deepEqual(validate(copy()), []);
  for (let mutate of [
    (x) => x.weapons.push(x.weapons[0]),
    (x) => x.maps[0].enemies.push("nonexistent"),
    (x) => (x.loot[0].icon = "missing"),
    (x) => (x.upgrades[0].mods.missing = 1),
    (x) => (x.tables[0].weights = [0]),
    (x) => (x.weapons[1].rate = -2),
  ]) {
    let d = copy();
    mutate(d);
    assert.ok(validate(d).length);
  }
  let d = copy();
  d.weapons.push({ ...d.weapons[0], id: "trial" });
  d.merchants[0].stock.push("trial");
  try {
    register(d);
    let s = start(),
      i = fresh("trial");
    s.stock.broker.push(i);
    assert.ok(trade(s, d.merchants[0], i, true));
    assert.ok(s.stash.includes(i));
  } finally {
    register(catalog);
  }
});
test("all fixed exits reachable from spawn, seeded worlds and valid caches", () => {
  for (let map of db.maps)
    for (let seed = 0; seed < 10; seed++) {
      let g = raid(start(), map, {}, seed);
      direction(g, g.p);
      for (let q of [
        ...g.exits,
        ...g.boxes.filter((o) => o.kind === "beacon"),
      ]) {
        assert.ok(!blocked(g, q.x, q.y, 14));
        assert.notEqual(
          g.flow[Math.floor(q.x / 40) + 105 * Math.floor(q.y / 40)],
          -1,
          map.id,
        );
      }
      for (let b of g.boxes)
        assert.ok(!blocked(g, b.x, b.y), JSON.stringify(b));
      assert.deepEqual(g.walls, raid(start(), map, {}, seed).walls);
    }
});
test("actual raid, take loot, reach beacon and lift, survive countdown, recover equipment", () => {
  let s = start(),
    g = raid(s, db.maps[0], {}, 11);
  g.wave = 999;
  g.event = 999;
  function walk(x, y) {
    for (let i = 0; i < 500 && dist(g.p, { x, y }) > 5; i++)
      step(
        g,
        {
          x: Math.abs(g.p.x - x) > 4 ? Math.sign(x - g.p.x) : 0,
          y: Math.abs(g.p.y - y) > 4 ? Math.sign(y - g.p.y) : 0,
        },
        dt,
      );
    assert.ok(dist(g.p, { x, y }) < 10);
  }
  walk(2195, 2100);
  let b = g.near;
  assert.ok(search(g, b));
  let i = b.items[0];
  assert.ok(take(g, b, i));
  assert.ok(!take(g, b, i));
  walk(2940, 2100);
  search(
    g,
    g.boxes.find((b) => b.kind === "beacon"),
  );
  walk(3360, 2100);
  walk(3360, 1680);
  let result;
  while (!result && g.time < 101) result = step(g, idle, dt);
  assert.equal(result, "win");
  finish(s, g, true);
  assert.equal(s.wins, 1);
  assert.ok(s.stash.includes(i));
  let state = JSON.parse(JSON.stringify(s));
  assert.deepEqual(state, s);
});
test("death, insurance, repair, recovery and no resale arbitrage", () => {
  let s = start(),
    g = raid(s, db.maps[0]);
  g.bag.push(fresh("pump"));
  g.p.hp = 0;
  assert.equal(step(g, idle, dt), "death");
  finish(s, g, false);
  assert.equal(s.stash.length, 2);
  assert.ok(repair(s, s.kit.primary) > 0);
  s.kit.pack.insured = true;
  finish(s, raid(s, db.maps[0], { risk: true }), false);
  assert.ok(!s.kit.primary && s.kit.pack);
  assert.ok(raid(s, db.maps[0]).p.weapon);
  for (let m of db.merchants) {
    s.rep[m.id] = 500;
    for (let id of m.stock) {
      let i = fresh(id);
      for (let other of db.merchants)
        assert.ok(price(s, m, i, true) > price(s, other, i, false));
    }
  }
  let m = db.merchants[0],
    i = s.stock[m.id][0];
  s.cash = 99999;
  assert.ok(trade(s, m, i, true));
  assert.ok(!trade(s, m, i, true));
  assert.ok(trade(s, m, i, false));
  assert.ok(!trade(s, m, i, false));
  assert.ok(s.cash < 99999);
});
test("upgrades, exclusion, magazine count, generation and stacking", () => {
  let g = raid(start(), db.maps[0]);
  assert.ok(!eligible({}).includes(D.sabot));
  gain(g, D.through);
  assert.equal(g.m.pierce, 1);
  assert.ok(eligible(g.ranks).includes(D.sabot));
  assert.ok(!eligible({ through: 1, duplex: 1 }).includes(D.sabot));
  let r = random(5);
  for (let t of db.tables)
    for (let n = 0; n < 100; n++) {
      let i = loot(t.id, 2, r);
      assert.ok(value(i) > 0 && weight(i) > 0 && i.condition > 0);
    }
  let stack = [],
    id = db.loot.find((i) => i.stack > 1).id;
  insert(stack, fresh(id));
  insert(stack, fresh(id));
  assert.equal(stack[0].n, 2);
  g.kit.primary = roll("triad", 2, r);
  g.kit.primary.condition = 62;
  delete g.ammo.primary;
  configure(g);
  step(g, { ...idle, manual: true, click: true, aim: 0 }, dt);
  assert.ok(Number.isInteger(g.ammo.primary));
});
test("late combat stress, navigation and full director cycle", () => {
  let g = raid(start(), db.maps[0], {}, 29);
  g.time = 900;
  for (let i = 0; i < 300; i++) spawn(g, D.sick);
  assert.ok(g.enemies.length > 245);
  let initial = g.enemies.length,
    t0 = performance.now();
  for (let i = 0; i < 900; i++) {
    g.p.hp = 100;
    let out = step(g, { x: Math.sin(i * 0.009), y: Math.cos(i * 0.009) }, dt);
    if (out === "level") gain(g, g.offers[0]);
    assert.ok(Number.isFinite(g.p.hp) && !blocked(g, g.p.x, g.p.y, 13));
  }
  console.log(
    initial +
      " enemies, " +
      ((performance.now() - t0) / 900).toFixed(2) +
      " ms/simulation step",
  );
  assert.ok(g.kills > 0);
});
