import {
  db,
  D,
  clamp,
  pick,
  sum,
  weight,
  stats,
  merge,
  def,
  eligible,
  weighted,
} from "./economy.js";
import {
  dist,
  angle,
  offset,
  move,
  blocked,
  clear,
  near,
  grid,
  direction,
} from "./world.js";
import { rules } from "./rules.js";
export const fx = (g, p, kind, r = 12, life = 0.28, text = "", color) => {
  if (g.fx.length < 380)
    g.fx.push({ x: p.x, y: p.y, kind, r, t: life, life, text, color });
};
export function configure(g, slot = g.slot) {
  const p = g.p,
    item = g.kit[slot];
  if (!item) return;
  g.slot = slot;
  p.weapon = def(item);
  let m = {};
  for (let [k, i] of Object.entries(g.kit))
    if (!def(i).group || slot === k) merge(m, stats(i));
  for (let [k, n] of Object.entries(g.ranks)) merge(m, D[k].mods, n);
  for (let k of [
    "slots",
    "pierce",
    "pellets",
    "ricochet",
    "quickdraw",
    "frag",
    "chain",
    "revive",
    "burst",
  ])
    m[k] = Math.round(m[k] || 0);
  g.m = new Proxy(m, { get: (o, k) => o[k] || 0 });
  p.maxHp = Math.max(1, 100 + g.m.hp);
  p.hp = Math.min(p.maxHp, p.hp);
  g.mag = Math.max(1, Math.round(p.weapon.mag * (1 + g.m.mag)));
  g.ammo[slot] ??= g.mag;
  g.reload = 0;
}
export function choices(g) {
  let pool = eligible(g.ranks),
    a = [];
  while (pool.length && a.length < 4) {
    let u = weighted(
      pool,
      (x) =>
        (0.62 + Math.min(0.18, g.time / 6000)) ** x.rarity *
        (x.requires?.length ? 1.65 : 1),
    );
    pool.splice(pool.indexOf(u), 1);
    a.push(u);
  }
  return a;
}
export function gain(g, u) {
  g.ranks[u.id] = (g.ranks[u.id] || 0) + 1;
  configure(g);
  g.p.hp = Math.max(
    1,
    Math.min(g.p.maxHp, g.p.hp + Math.max(0, u.mods.hp || 0)),
  );
}
export function spawn(g, d, pos, elite = false) {
  if (!d || g.enemies.length >= rules.maxEnemies) return;
  let a = pos || offset(g.p, 690 + Math.random() * 180, Math.random() * 6.28);
  for (let i = 0; i < 60; i++) {
    a.x = clamp(a.x, 55, g.size - 55);
    a.y = clamp(a.y, 55, g.size - 55);
    if (!blocked(g, a.x, a.y, d.radius) && dist(a, g.p) > 130) break;
    a = offset(a, 70, Math.random() * 6.28);
  }
  if (blocked(g, a.x, a.y, d.radius) || dist(a, g.p) < 100) return;
  let hp =
    d.hp * (1 + g.time / rules.healthStep) * g.map.difficulty * (elite ? 2 : 1);
  let e = {
    ...a,
    def: d,
    hp,
    maxHp: hp,
    angle: 0,
    flash: 0,
    elite,
    cd: 1,
    wind: 0,
    aim: 0,
    side: Math.random() < 0.5 ? -1 : 1,
    phase: Math.random() * 6,
    status: {},
    kx: 0,
    ky: 0,
  };
  g.enemies.push(e);
  return e;
}
function inflict(o, type) {
  if (type && type !== o.def?.resist)
    o.status[type] = type === "shock" ? 0.52 : 3;
}
export function hurt(g, n, type) {
  let { p, m } = g;
  if (p.inv > 0 || Math.random() < m.dodge) return;
  n =
    Math.max(n * 0.22, n - m.armor) * (type ? 1 - clamp(m.resist, 0, 0.85) : 1);
  let block = Math.min(p.shield, n);
  p.shield -= block;
  p.hp -= n - block;
  p.inv = 0.24;
  inflict(p, type);
  g.shake = 4;
  g.sound("hurt");
}
export function heal(g, n) {
  let p = g.p;
  n *= Math.max(0.12, 1 + g.m.heal - g.rad * 0.007);
  p.shield = Math.min(g.m.shield, p.shield + Math.max(0, p.hp + n - p.maxHp));
  p.hp = Math.min(p.hp + n, p.maxHp);
}
function hit(g, e, n, t = 0, k = 0, type = "", ours = true) {
  if (e.hp <= 0) return;
  e.hp -= n;
  e.flash = 0.09;
  e.kx += Math.cos(t) * k;
  e.ky += Math.sin(t) * k;
  if (k > 160) e.cd += 0.1;
  inflict(e, type);
  if (n > 3) {
    fx(g, e, "blood");
    if (!g.reduced && ours)
      fx(g, e, "text", 12, 0.48, String(Math.ceil(n)), "#ffe5a0");
    g.sound("hit");
  }
  if (e.hp > 0 || !ours) return;
  g.kills++;
  if (e.def.faction === "mutant") g.mutants++;
  g.drops.push({
    x: e.x,
    y: e.y,
    kind: "xp",
    n: e.def.boss ? 80 : e.elite ? 12 + g.m.bounty : 3,
  });
  if (Math.random() < 0.12 || e.elite)
    g.drops.push({
      x: e.x + 12,
      y: e.y,
      kind: Math.random() < rules.medChance ? "med" : "scrap",
    });
  if (e.def.boss || Math.random() < 0.028)
    g.boxes.push({
      x: e.x,
      y: e.y,
      table: e.def.boss
        ? "hidden"
        : e.def.faction === "human"
          ? "military"
          : "research",
      kind: "corpse",
      open: false,
      hot: !!e.def.boss,
    });
  if (e.def.boss) g.reward += 1200;
  heal(g, n * g.m.leech);
}
export function area(g, a, r, n, type = "", enemy = false) {
  fx(g, a, "wave", r, 0.38);
  if (enemy) {
    if (dist(a, g.p) < r) hurt(g, n, type);
    return;
  }
  near(g.grid, a, r + 45, (e) => {
    if (dist(e, a) < r + e.def.radius) hit(g, e, n, angle(a, e), 250, type);
  });
}
function target(g, a, r, ignore = [], los = true) {
  let found,
    best = r;
  near(g.grid, a, r, (e) => {
    if (e.hp <= 0 || ignore.includes(e)) return;
    let d = dist(a, e);
    if (d < best && (!los || clear(g, a, e))) {
      found = e;
      best = d;
    }
  });
  return found;
}
const pool = [];
function shot(g, p, t, n, speed, range, opts = {}) {
  if (g.bullets.length > 1100) return;
  let b = pool.pop() || {};
  Object.assign(
    b,
    {
      x: p.x,
      y: p.y,
      vx: Math.cos(t) * speed,
      vy: Math.sin(t) * speed,
      left: range,
      n,
      t,
      speed,
      hostile: false,
      status: "",
      blast: 0,
      pierce: 0,
      kick: 0,
      ap: 0,
      seen: [],
      ric: 0,
      faction: "",
      chain: 0,
      travel: 0,
    },
    opts,
  );
  g.bullets.push(b);
}
function explode(g, b) {
  fx(g, b, "blast", b.blast, 0.32);
  g.shake = 5;
  g.sound("boom");
  area(g, b, b.blast, b.n, b.status, b.hostile);
  if (
    !b.hostile &&
    g.m.frag &&
    g.enemies.some((e) => e.hp <= 0 && dist(b, e) < b.blast + 40)
  )
    for (let i = 0; i < g.m.frag; i++)
      shot(g, b, (i * 6.28) / g.m.frag, b.n * 0.4, 600, 220);
}
function projectiles(g, dt) {
  let { p, m } = g;
  for (let i = g.bullets.length - 1; i >= 0; i--) {
    let b = g.bullets[i],
      steps = Math.ceil((dt * b.speed) / 12);
    for (let j = 0; j < steps; j++) {
      b.x += (b.vx * dt) / steps;
      b.y += (b.vy * dt) / steps;
      b.left -= (b.speed * dt) / steps;
      b.travel += (b.speed * dt) / steps;
      if (blocked(g, b.x, b.y)) {
        b.left = 0;
        break;
      }
      if (b.hostile && dist(b, p) < 15) {
        if (!b.blast) hurt(g, b.n, b.status);
        b.left = 0;
        break;
      }
      near(g.grid, b, 50, (e) => {
        if (
          b.left <= 0 ||
          e.hp <= 0 ||
          e.def.faction === b.faction ||
          b.seen.includes(e) ||
          dist(b, e) > e.def.radius + 3
        )
          return;
        if (b.blast) {
          b.left = 0;
          return;
        }
        let weak =
          Math.abs(Math.sin(angle(b, e) - b.t)) * dist(b, e) <
          e.def.radius * 0.26;
        let crit =
          !b.hostile && Math.random() < 0.08 + m.crit + (weak ? 0.18 : 0);
        if (crit) p.haste = m.haste;
        let damage =
          b.n *
          (crit ? 1.65 + m.critDamage : 1) *
          (b.hostile
            ? 1
            : 1 +
              (b.travel < 155 ? m.close : 0) +
              (b.travel > 300 ? m.far : 0) +
              (e.elite || e.def.boss ? m.elite : 0));
        if (e.def.behavior === "shield" && Math.cos(e.angle - b.t) < -0.55)
          damage *= 0.5;
        damage = Math.max(
          damage * 0.18,
          damage - Math.max(0, e.def.armor - b.ap),
        );
        if (!b.hostile && !e.def.boss && e.hp / e.maxHp < m.execute)
          damage = e.hp;
        hit(g, e, damage, b.t, b.kick, b.status, !b.hostile);
        b.seen.push(e);
        if (b.hostile) {
          b.left = 0;
          return;
        }
        b.n *= 1 + m.ramp;
        if (b.chain || b.ric) {
          let next = target(g, b, 210, b.seen);
          if (next) {
            if (b.chain) {
              b.chain--;
              b.status = "shock";
            } else b.ric--;
            b.t = angle(b, next);
            b.vx = Math.cos(b.t) * b.speed;
            b.vy = Math.sin(b.t) * b.speed;
            b.left = 235;
            return;
          }
        }
        if (b.pierce-- <= 0) b.left = 0;
      });
      if (b.left <= 0) break;
    }
    if (b.left <= 0) {
      if (b.blast) explode(g, b);
      else fx(g, b, "hit", 5, 0.1);
      pool.push(b);
      g.bullets[i] = g.bullets.at(-1);
      g.bullets.pop();
    }
  }
}
export function reload(g) {
  let { p, m, slot } = g,
    w = p.weapon;
  if (g.reload || g.ammo[slot] >= g.mag || w.group === "melee") return;
  g.reload = Math.max(
    0.16,
    (w.reload / (1 + m.reload)) * (1 + (100 - g.kit[slot].condition) * 0.004),
  );
  g.sound("reload");
  if (m.wave && g.time >= (g.nextWave || 0)) {
    area(g, p, 165, m.wave, "shock");
    g.nextWave = g.time + g.reload;
  }
  if (!g.ammo[slot] && m.quickdraw && !g.emptyProc?.[slot] && g.kit.sidearm) {
    g.emptyProc ??= {};
    g.emptyProc[slot] = true;
    let e = target(g, p, 460);
    if (e)
      for (let i = 0; i < m.quickdraw; i++)
        shot(
          g,
          p,
          angle(p, e) + Math.random() * 0.1 - 0.05,
          def(g.kit.sidearm).damage,
          860,
          460,
        );
  }
}
function fire(g, input, dt) {
  let { p, m, slot } = g,
    w = p.weapon;
  p.flash -= dt;
  g.cool -= dt;
  g.recoil = Math.max(0, g.recoil - dt * 0.24);
  if (!g.reload && !g.ammo[slot]) reload(g);
  if (g.reload) {
    g.reload = Math.max(0, g.reload - dt);
    if (!g.reload) {
      g.ammo[slot] = g.mag;
      if (g.emptyProc) delete g.emptyProc[slot];
    }
    return;
  }
  if (g.cool > 0 || p.status.shock > 0) return;
  let range = w.range * (1 + m.range),
    e = input.manual ? null : target(g, p, range);
  if (input.manual) {
    p.angle = input.aim;
    if (!input.click && (!w.auto || !input.down)) return;
    input.click = false;
  } else if (!e) return;
  else p.angle = angle(p, e);
  let melee = w.group === "melee";
  let amount = Math.max(1, w.pellets + m.pellets),
    rounds = melee ? 1 : Math.min(g.ammo[slot], 1 + m.burst);
  let n =
    w.damage *
    (0.62 + 0.0038 * g.kit[slot].condition) *
    (1 +
      m.damage +
      (p.hp < p.maxHp * 0.4 ? m.low : 0) +
      (!p.moving ? m.still : 0) +
      (g.rad > 40 ? m.toxic : 0));
  g.cool = 1 / (w.rate * (1 + m.rate));
  p.flash = 0.075;
  g.recoil = Math.min(0.16, g.recoil + (w.auto ? 0.02 : 0.01));
  g.sound(w.group);
  if (melee) {
    fx(g, p, "wave", range, 0.16);
    near(g.grid, p, range, (o) => {
      if (
        dist(p, o) <= range &&
        Math.cos(angle(p, o) - p.angle) > 0.1 &&
        clear(g, p, o)
      ) {
        hit(g, o, n, p.angle, w.kick * (1 + m.knock), w.status);
        if (m.chain) {
          let next = target(g, o, 180, [o]);
          if (next)
            shot(g, o, angle(o, next), n * 0.7, 730, 200, {
              chain: m.chain - 1,
              status: "shock",
              seen: [o],
            });
        }
      }
    });
    return;
  }
  fx(g, p, "shell", 4, 0.42);
  fx(g, offset(p, 35, p.angle), "smoke", 14, 0.3);
  for (let j = 0; j < amount * rounds; j++) {
    let t =
      p.angle +
      ((Math.random() - 0.5) * (w.spread + g.recoil)) /
        Math.max(0.2, 1 + m.accuracy);
    let type =
      ["shock", "bleed", "burn", "poison"].find((k) => Math.random() < m[k]) ||
      w.status;
    shot(g, p, t, n, w.blast ? 480 : 980, range, {
      status: type,
      blast: w.blast * (1 + m.blast),
      kick: w.kick * (1 + m.knock),
      ap: w.ap + m.ap,
      pierce: w.pierce + m.pierce,
      ric: m.ricochet,
      chain: m.chain,
    });
  }
  g.ammo[slot] -= rounds;
  if (!g.ammo[slot]) reload(g);
}
function attack(g, e, a) {
  let d = e.def,
    b = d.behavior,
    n = d.damage * (e.elite ? 1.45 : 1),
    t = e.aim;
  if (d.boss && e.special) {
    switch (d.boss) {
      case "brood":
        for (let i = 0; i < 6; i++)
          spawn(
            g,
            db.enemies.find((x) => x.behavior === "swarm"),
            offset(e, 80, i),
          );
        break;
      case "quake":
        area(g, e, 245, n, "shock", true);
        break;
      case "beam":
        for (let i = 1; i <= 15; i++)
          area(g, offset(e, 40 * i, t), 26, n, "burn", true);
        break;
      default:
        for (let i = 0; i < 18; i++)
          shot(
            g,
            e,
            d.boss === "nova" ? i * 0.35 : t + (i - 9) * 0.08,
            n,
            230,
            610,
            { hostile: true, faction: d.faction, status: d.status },
          );
    }
    return;
  }
  if (d.range < 80) {
    if (dist(a, e) < d.range + 22) {
      if (a === g.p) {
        hurt(g, n, d.status);
        if (g.m.thorns) hit(g, e, g.m.thorns);
      } else hit(g, a, n, t, 0, d.status, false);
    }
    if (b === "spread")
      g.hazards.push({ x: e.x, y: e.y, r: 58, kind: "gas", ttl: 8 });
  } else
    for (let j = 0; j < (b === "flank" ? 5 : 1); j++)
      shot(
        g,
        e,
        t + (b === "flank" ? (j - 2) * 0.12 : 0),
        n,
        b === "snipe" ? 640 : 240,
        b === "grenade" ? dist(a, e) : d.range + 130,
        {
          hostile: true,
          status: d.status,
          faction: d.faction,
          blast: b === "grenade" ? 88 : b === "spit" ? 40 : 0,
        },
      );
}
function ai(g, e, dt) {
  let d = e.def,
    b = d.behavior,
    p = g.p;
  e.flash -= dt;
  e.cd -= dt;
  if (e.status.shock > 0) return;
  if (e.wind > 0) {
    e.wind = Math.max(0, e.wind - dt);
    if (!e.wind) {
      attack(g, e, e.focus);
      e.cd = d.delay;
    }
    return;
  }
  let a = p,
    l = dist(p, e);
  if (l > 160 && l < 800 && g.frame % 12 === 0) {
    e.rival = null;
    let best = Math.min(255, l);
    near(g.grid, e, best, (o) => {
      if (o.def.faction !== d.faction && dist(o, e) < best) {
        e.rival = o;
        best = dist(o, e);
      }
    });
  }
  if (e.rival?.hp > 0 && dist(e, e.rival) < l) {
    a = e.rival;
    l = dist(e, a);
  }
  let sight = l < 870 && clear(g, e, a),
    t = (e.angle = angle(e, a)),
    speed = d.speed * (e.elite ? 1.18 : 1);
  if (!sight && a === p && b !== "burrow") t = direction(g, e);
  if (
    d.boss &&
    (d.boss !== "quake" || l < 230) &&
    g.time >= (e.next || 0) &&
    l < 540 &&
    sight
  ) {
    e.next = g.time + 7;
    e.special = true;
    e.focus = a;
    e.aim = t;
    e.wind = 1.35;
    g.notify(d.name + " / " + d.boss.toUpperCase());
    return;
  }
  if (l < d.range && sight && e.cd <= 0) {
    e.special = false;
    e.wind = b === "snipe" ? 0.95 : b === "grenade" ? 0.75 : 0.28;
    e.aim = t;
    e.focus = a;
    return;
  }
  if (b === "regen") e.hp = Math.min(e.maxHp, e.hp + dt * d.hp * 0.03);
  if (b === "distort" && l < 185) g.slow = 0.55;
  if (sight && d.range >= 80 && l < d.range * 0.85) {
    if (l < d.range * 0.42 || e.hp < e.maxHp * 0.25) t += Math.PI;
    else t += e.side * 1.57;
    if (d.faction === "human" && e.cd > 0.8 && g.frame % 20 === 0) {
      let best = 240;
      e.cover = null;
      for (let w of g.walls) {
        let c = { x: w.x + w.w / 2, y: w.y + w.h / 2 };
        if (dist(c, e) > 300) continue;
        let pt = offset(c, Math.max(w.w, w.h) / 2 + 24, angle(a, c));
        if (
          dist(pt, e) < best &&
          !blocked(g, pt.x, pt.y, 15) &&
          !clear(g, pt, a)
        ) {
          best = dist(pt, e);
          e.cover = pt;
        }
      }
    }
  }
  if (e.cover && e.cd > 0.6) t = angle(e, e.cover);
  if (sight && l > 90 && ["pack", "flank", "swarm"].includes(b))
    t += e.side * (b === "flank" ? 0.85 : 0.48) * Math.sin(g.time + e.phase);
  if (
    b === "charge" &&
    sight &&
    l < 250 &&
    Math.sin(g.time * 2 + e.phase) > 0.4
  )
    speed *= 2.6;
  let dx = Math.cos(t) * speed,
    dy = Math.sin(t) * speed;
  near(g.grid, e, 34, (o) => {
    if (o === e) return;
    let x = e.x - o.x,
      y = e.y - o.y,
      f =
        (e.def.radius + o.def.radius) / Math.max(1, Math.sqrt(x * x + y * y)) -
        1;
    if (f > 0) {
      dx += x * f * 3;
      dy += y * f * 3;
    }
  });
  if (b === "burrow" && (!sight || blocked(g, e.x, e.y, 14))) {
    e.x += dx * dt;
    e.y += dy * dt;
  } else move(g, e, (dx + e.kx) * dt, (dy + e.ky) * dt, Math.min(16, d.radius));
  e.kx *= 0.84;
  e.ky *= 0.84;
}
export function combat(g, input, dt) {
  g.grid = grid(g.enemies);
  for (let o of [g.p, ...g.enemies]) {
    for (let k in o.status) {
      if ((o.status[k] -= dt) <= 0) delete o.status[k];
      else if (k !== "shock") {
        let n = dt * (k === "burn" ? 9 : k === "poison" ? 5 : 7);
        if (o === g.p) o.hp -= n * 0.28 * (1 - clamp(g.m.resist, 0, 0.85));
        else hit(g, o, n);
      }
    }
    if (o !== g.p && o.hp > 0) ai(g, o, dt);
  }
  fire(g, input, dt);
  projectiles(g, dt);
  if (g.m.drone && (g.drone -= dt) <= 0) {
    let e = target(g, g.p, 430);
    if (e) shot(g, g.p, angle(g.p, e), 32, 800, 450);
    g.drone = 1 / g.m.drone;
  }
  g.enemies = g.enemies.filter(
    (e) => (e.hp > 0 && dist(e, g.p) < 1500) || (e.hp > 0 && e.def.boss),
  );
}
