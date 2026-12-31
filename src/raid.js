import { world, random, dist, offset, angle, move, blocked } from "./world.js";
import {
  db,
  D,
  pick,
  clamp,
  sum,
  weight,
  loot,
  insert,
  def,
} from "./economy.js";
import {
  configure,
  combat,
  fx,
  spawn,
  area,
  hurt,
  heal,
  choices,
} from "./combat.js";
import { events, rules } from "./rules.js";
export function raid(s, map, options = {}, seed = Date.now() >>> 0) {
  let g = {
    zones: [],
    ...world(map, seed),
    seed,
    r: random(seed),
    p: {
      x: 2100,
      y: 2100,
      hp: 100,
      angle: 0,
      status: {},
      shield: 0,
      inv: 0,
      haste: 0,
      flash: 0,
    },
    time: 0,
    frame: 0,
    shake: 0,
    storm: 0,
    enemies: [],
    drops: [],
    bullets: [],
    fx: [],
    bag: [],
    kit: structuredClone(s.kit),
    built: s.built,
    ranks: {},
    xp: 0,
    level: 1,
    next: rules.xp,
    ammo: {},
    reload: 0,
    recoil: 0,
    cool: 0,
    drone: 0,
    kills: 0,
    scrap: 0,
    mutants: 0,
    rad: 0,
    stamina: 100,
    slow: 1,
    reward: 0,
    extract: 0,
    tactical: 0,
    medical: 0,
    wave: 0,
    boss: rules.bossEvery,
    event: 52,
    pulse: 0,
    reduced: s.reduced,
    sound: () => {},
    notify: () => {},
    ...options,
  };
  configure(g, g.kit.primary ? "primary" : "sidearm");
  g.p.hp = g.p.maxHp;
  capacity(g);
  return g;
}
export function capacity(g) {
  g.limit = 12 + g.m.slots;
  g.max = Math.max(1, 22 + g.m.capacity);
  g.load = sum([...g.bag, ...Object.values(g.kit)], weight);
  g.detect = 95 + g.m.detect + 200 * g.built.includes(4);
}
export function take(g, b, i) {
  if (
    !b.items.includes(i) ||
    g.load + weight(i) > g.max * 1.5 ||
    !insert(g.bag, i, g.limit)
  )
    return false;
  b.items.splice(b.items.indexOf(i), 1);
  b.open = !b.items.length;
  capacity(g);
  return true;
}
export function search(g, b) {
  if (b.kind === "beacon") {
    b.open = g.beacon = true;
    g.notify(
      g.time >= 90
        ? "Rail lift online • 55 m north-east"
        : "Rail lift requested • opens at 01:30",
    );
    return false;
  }
  if (!b.items) {
    let bonus =
      g.time / 590 +
      g.m.luck +
      (g.risk ? 0.85 : 0) +
      Number(!!g.night) +
      (g.map.difficulty - 1) +
      (b.hot ? 1 : 0);
    b.items = Array.from(
      { length: b.hot ? 4 : 2 + Math.floor(g.r() * 2) },
      () => loot(b.table, bonus, g.r),
    );
    if (b.table === "research") g.research = (g.research || 0) + 1;
    if (b.items.some((i) => i.tier > 1)) g.sound("rare");
    heal(g, g.m.scavenge);
  }
  return true;
}
function encounter(g) {
  let name = pick(events, g.r),
    a;
  for (let i = 0; i < 50; i++) {
    a = offset(g.p, 410, g.r() * 6.28);
    if (!blocked(g, a.x, a.y, 24)) break;
  }
  let j = events.indexOf(name);
  if (j === 7) g.storm = 25;
  else if (j === 8) g.exits.push({ ...a, active: true, name: "Tunnel" });
  else if ([1, 2, 3].includes(j)) {
    for (let i = 0; i < 10; i++) {
      let f = j === 1 || (j === 2 && i % 2) ? "human" : "mutant";
      spawn(
        g,
        pick(db.enemies.filter((e) => e.faction === f && !e.boss)),
        offset(a, 95, i),
      );
    }
  } else {
    g.boxes.push({
      ...a,
      table: j === 6 ? "medical" : j === 4 ? "military" : "hidden",
      kind: j === 4 ? "car" : "drop",
      hot: true,
      open: false,
    });
    if (j === 5) g.hazards.push({ ...a, r: 88, kind: "radiation" });
    if (j === 6)
      for (let i = 0; i < 4; i++)
        spawn(
          g,
          pick(db.enemies.filter((e) => e.faction === "human" && !e.boss)),
          offset(a, 55, i),
        );
  }
  g.notify(
    name +
      (j === 7
        ? ""
        : " • 41m " + (a.y < g.p.y ? "N" : "S") + (a.x < g.p.x ? "W" : "E")),
  );
}
function director(g, dt) {
  if (g.time >= g.event) {
    encounter(g);
    g.event += 55 + g.r() * 40;
  }
  if (g.time >= g.boss) {
    spawn(g, D[g.map.boss]);
    g.notify("CONTACT / " + D[g.map.boss].name);
    g.boss += rules.bossEvery;
  }
  if ((g.wave -= dt) > 0) return;
  g.wave = rules.wave / (1 + g.time / rules.acceleration);
  let pool = g.map.enemies
    .map((k) => D[k])
    .filter((d) => !d.boss && (!d.min || d.min <= g.time / 60));
  for (
    let i = 0;
    i <
    Math.ceil(
      (2 + g.time / rules.budgetStep) * g.map.difficulty * (g.risk ? 1.26 : 1),
    );
    i++
  )
    spawn(g, pick(pool, g.r), null, g.r() < rules.elite + g.time / 15000);
}
export function tactical(g) {
  if (g.tactical > 0 || !g.kit.utility) return;
  let { p, m } = g,
    action = def(g.kit.utility).active || "pulse";
  g.tactical = 18 / (1 + m.cooldown);
  if (action === "heal") heal(g, 40);
  else if (action === "dash") {
    p.inv = 1;
    for (let i = 0; i < 16; i++)
      move(g, p, 10 * Math.cos(p.angle), 10 * Math.sin(p.angle), 14);
  } else if (action === "mine")
    g.zones.push({ ...p, r: 145, n: 180, t: 14, mine: true });
  else if (action === "grenade") {
    let a = offset(p, 175, p.angle);
    area(g, a, 182 * (1 + m.blast), 115, "burn");
    fx(g, a, "blast", 160, 0.4);
  } else area(g, p, 205, 38, "shock");
  g.sound("boom");
}
function environment(g, dt) {
  let { p, m } = g,
    rate = 0.01 + g.time / 50000 + (g.storm > 0 ? 0.4 : 0);
  g.danger = "";
  g.hazards = g.hazards.filter((h) => h.ttl === undefined || (h.ttl -= dt) > 0);
  for (let h of g.hazards)
    if (dist(h, p) < h.r) {
      g.danger = h.kind;
      switch (h.kind) {
        case "rubble":
          g.slow = 0.48;
          break;
        case "water":
          g.slow = 0.68;
          rate += 1;
          break;
        case "gravity": {
          let a = angle(p, h);
          move(g, p, Math.cos(a) * dt * 110, Math.sin(a) * dt * 110, 14);
          break;
        }
        case "gas":
          rate += 1.2;
          p.status.poison = 2;
          break;
        case "radiation":
          rate += 4;
          break;
        case "spill":
          p.status.burn = 1;
          break;
        case "electric":
          if (Math.sin(g.time * 4) > 0.94) hurt(g, 10, "shock");
      }
    }
  g.rad = clamp(g.rad + dt * rate * (1 - clamp(m.resist, 0, 0.9)), 0, 100);
  if (g.rad >= 85) p.hp -= dt * 2;
  if (
    g.built.includes(5) &&
    Math.floor(g.time / 5) !== Math.floor((g.time - dt) / 5)
  )
    g.rad = Math.max(0, g.rad - 1);
}
export function step(g, input, dt) {
  let { p, m } = g;
  g.zones ??= [];
  g.frame++;
  g.time += dt;
  for (let k of ["storm", "shake", "tactical", "medical"])
    g[k] = Math.max(0, g[k] - dt * (k === "shake" ? 30 : 1));
  p.inv -= dt;
  p.haste -= dt;
  g.fx = g.fx.filter((f) => (f.t -= dt) > 0);
  director(g, dt);
  environment(g, dt);
  let x = input.x,
    y = input.y,
    l = Math.hypot(x, y),
    heavy = Math.max(0, g.load / g.max - 1);
  p.moving = l > 0;
  p.sprinting = p.moving && input.run && g.stamina > 0 && !g.tired;
  g.stamina = clamp(
    g.stamina +
      dt *
        (p.sprinting ? -22 * (1 + heavy) : 12) *
        (p.sprinting ? 1 : 1 + m.stamina),
    0,
    100 + 100 * m.stamina,
  );
  if (!g.stamina) g.tired = true;
  if (g.stamina > 22) g.tired = false;
  let speed =
    175 *
    Math.max(0.35, 1 + m.speed - heavy * 0.72 + (p.haste > 0 ? 0.25 : 0)) *
    (p.sprinting ? 1.52 + m.sprint : 1) *
    g.slow *
    (p.status.shock ? 0.28 : 1);
  g.slow = 1;
  if (l) move(g, p, (x / l) * speed * dt, (y / l) * speed * dt, 14);
  if (input.manual) p.angle = input.aim;
  combat(g, input, dt);
  heal(g, m.regen * dt);
  if ((g.pulse -= dt) <= 0) {
    g.pulse = 0.5;
    if (m.aura) area(g, p, 105, m.aura * 0.5);
    if (p.sprinting && m.trail)
      g.zones.push({ x: p.x, y: p.y, r: 68, n: m.trail, t: 3 });
    for (let z of g.zones) {
      fx(g, z, "trail", z.r, 0.6);
      if (!z.mine || g.enemies.some((e) => dist(z, e) < 78)) {
        area(g, z, z.r, z.n, "poison");
        if (z.mine) z.t = 0;
      }
      z.t -= 0.5;
    }
    g.zones = g.zones.filter((z) => z.t > 0);
  }
  g.drops = g.drops.filter((o) => {
    let d = dist(o, p);
    if (d > Math.max(rules.magnet, rules.magnet + m.detect)) return d < 1750;
    if (d > 20) {
      Object.assign(o, offset(o, dt * 450, angle(o, p)));
      return true;
    }
    if (o.kind === "xp") g.xp += o.n * (1 + m.xp);
    else if (o.kind === "med") heal(g, 22);
    else {
      g.scrap++;
      if (m.trap)
        g.zones.push({ x: p.x, y: p.y, r: 134, n: m.trap, t: 15, mine: true });
    }
    return false;
  });
  g.near = null;
  let best = 75;
  for (let b of g.boxes)
    if (!b.open && dist(b, p) <= best) {
      best = dist(b, p);
      g.near = b;
    }
  g.exits[1].active = !!g.beacon && g.time >= 90;
  g.exits[0].active = g.time >= rules.firstExit;
  g.exits[2].active = g.time >= rules.lateExit;
  let exit = g.exits.find((o) => o.active && dist(o, p) < 86);
  g.duration = (7 * (1 + heavy)) / (1 + m.extract);
  if (exit && !g.inside) g.sound("exit");
  g.inside = exit;
  g.extract = exit && !input.hold ? g.extract + dt : 0;
  if (p.hp <= 0) {
    if ((g.revived || 0) < m.revive) {
      g.revived = (g.revived || 0) + 1;
      p.hp = p.maxHp * 0.6;
      p.inv = 3;
    } else return "death";
  }
  if (g.extract >= g.duration) return "win";
  if (g.xp >= g.next) {
    g.xp -= g.next;
    g.level++;
    g.next += rules.xpStep;
    g.offers = choices(g);
    if (g.offers.length) return "level";
  }
}
