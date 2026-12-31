import { db as base, validate } from "./content/index.js";
import { rules, affixes, contracts, facilities } from "./rules.js";
export const pick = (a, r = Math.random) => a[Math.floor(r() * a.length)];
export const clamp = (n, a = 0, b = 1) => Math.max(a, Math.min(b, n));
export const sum = (a, f) => a.reduce((s, x) => s + f(x), 0);
export let db, D;
export function register(data) {
  let errors = validate(data);
  if (errors.length) throw Error(errors.join("\n"));
  db = data;
  D = Object.fromEntries(
    Object.values(data)
      .flat()
      .map((x) => [x.id, x]),
  );
}
register(base);
export const def = (i) => D[i.id];
export function roll(id, bonus = 0, r = Math.random, retail = false) {
  const b = D[id],
    gear = b.group || (b.slot && !b.groups);
  const tier =
    gear && !retail
      ? clamp(b.rarity + Math.floor(-Math.log(1 - r()) * 0.65 + bonus), 0, 5)
      : b.rarity;
  let traits = [];
  if (gear && !retail)
    for (let n = 0; n < Math.ceil(tier / 2); n++)
      traits.push(
        pick(
          affixes.filter((a) => !traits.includes(a) && (a.min || 0) <= tier),
          r,
        ),
      );
  return {
    id,
    n: 1,
    tier,
    condition: gear && !retail ? Math.floor(36 + r() * 65) : 100,
    origin: gear ? pick(["Volna", "Kestrel", "Dvina", "Arsenal"], r) : "",
    traits: traits.map((a) => a.id),
    parts: [],
  };
}
export const label = (i) =>
  (i.condition < 50
    ? "Worn "
    : i.traits.length
      ? (affixes.find((a) => a.id === i.traits[0])?.name || "Legacy") + " "
      : "") +
  def(i).name +
  (i.traits.length > 1
    ? " / " +
      i.traits
        .slice(1)
        .map((id) => affixes.find((a) => a.id === id)?.name || "Legacy")
        .join(" ")
    : "");
export const weight = (i) => def(i).weight * i.n + sum(i.parts, weight);
export const value = (i) =>
  Math.round(
    def(i).value *
      i.n *
      (1 + 0.23 * (i.tier - def(i).rarity)) *
      (0.25 + 0.0075 * i.condition) +
      sum(i.parts, value),
  );
export const repair = (s, i) =>
  Math.ceil(
    (100 - i.condition) *
      0.01 *
      def(i).value *
      rules.repair *
      (s.built.includes(1) ? 0.5 : 1),
  );
export function insert(list, i, limit = Infinity) {
  let stack = def(i).stack || 1,
    targets = list.filter(
      (j) => j.id === i.id && !!j.star === !!i.star && j.n < stack,
    );
  if (list.length >= limit && sum(targets, (j) => stack - j.n) < i.n)
    return false;
  for (let j of targets) {
    let n = Math.min(i.n, stack - j.n);
    j.n += n;
    i.n -= n;
    if (!i.n) return true;
  }
  list.push(i);
  return true;
}
export const fresh = (id) => roll(id, 0, Math.random, true);
export function start() {
  const s = {
    cash: 2100,
    scrap: 0,
    stash: ["pump", "vest"].map(fresh),
    kit: {
      primary: fresh("ak47"),
      sidearm: fresh("p9"),
      pack: fresh("sling"),
      utility: fresh("bomb"),
    },
    built: [],
    rep: {},
    jobs: contracts.map(() => 0),
    completed: [],
    runs: 0,
    wins: 0,
    stock: {},
    volume: 0.38,
    music: 0.18,
    reduced: false,
  };
  restock(s);
  return s;
}
export function restock(s) {
  for (let m of db.merchants) {
    let ids = [...m.stock].sort(() => Math.random() - 0.5);
    s.stock[m.id] = ids
      .slice(0, rules.stock + Math.floor((s.rep[m.id] || 0) / 5))
      .map(fresh);
  }
}
export const price = (s, m, i, buy = false) =>
  Math.max(
    1,
    Math.round(
      value(i) *
        (buy
          ? Math.max(1.01, m.sell - Math.min(0.12, (s.rep[m.id] || 0) * 0.005))
          : Math.min(
              rules.margin,
              m.buy * (m.categories.includes(def(i).category) ? 1.47 : 0.85),
            )),
    ),
  );
export const space = (s) => 48 + 24 * s.built.includes(0);
export function trade(s, m, i, buy) {
  const list = buy ? s.stock[m.id] : s.stash,
    cost = price(s, m, i, buy);
  if (
    !list.includes(i) ||
    i.star ||
    (buy && (s.cash < cost || !insert(s.stash, i, space(s))))
  )
    return false;
  list.splice(list.indexOf(i), 1);
  s.cash += buy ? -cost : cost;
  s.rep[m.id] = (s.rep[m.id] || 0) + 1;
  return true;
}
export function finish(s, g, won) {
  s.runs++;
  s.wins += +won;
  if (won) {
    for (let i of g.bag) insert(s.stash, i);
    s.scrap += g.scrap;
    s.cash += g.reward;
    if (g.risk && g.time >= 300) s.jobs[4]++;
  }
  for (let [k, i] of Object.entries(s.kit)) {
    if (!won && g.risk && !i.insured && k !== "sidearm") {
      delete s.kit[k];
      continue;
    }
    i.condition = Math.max(
      5,
      i.condition - (won ? Math.floor(g.time / 160) : rules.wear),
    );
    delete i.insured;
  }
  restock(s);
}
export function consume(s, category, n, commit = false) {
  const list = s.stash.filter((i) => !i.star && def(i).category === category);
  if (sum(list, (i) => i.n) < n) return false;
  if (commit) {
    for (let i of list) {
      let take = Math.min(n, i.n);
      i.n -= take;
      n -= take;
    }
    s.stash = s.stash.filter((i) => i.n);
  }
  return true;
}
export function merge(to, mods, f = 1) {
  for (const [k, v] of Object.entries(mods || {})) to[k] = (to[k] || 0) + v * f;
  return to;
}
export function stats(i) {
  let a = {};
  for (let j of [i, ...i.parts]) {
    merge(a, def(j).mods, 0.5 + j.condition * 0.005);
    for (let t of j.traits) merge(a, affixes.find((x) => x.id === t)?.mods);
  }
  return a;
}
export function eligible(ranks) {
  return db.upgrades.filter(
    (u) =>
      (ranks[u.id] || 0) < u.max &&
      (!u.requires || u.requires.every((id) => ranks[id])) &&
      !u.excludes?.some((id) => ranks[id]) &&
      !db.upgrades.some((v) => ranks[v.id] && v.excludes?.includes(u.id)),
  );
}
export function loot(table, bonus, r = Math.random) {
  let t = D[table],
    gear = r() < t.gear;
  let pool = gear
    ? [...db.weapons, ...db.attachments, ...db.equipment]
    : db.loot.filter((i) => t.categories.includes(i.category));
  let b = weighted(
    pool,
    (i) =>
      (t.weights?.[t.categories.indexOf(i.category)] ?? 1) *
      Math.pow(clamp(0.32 + bonus * 0.12, 0.25, 0.94), i.rarity),
    r,
  );
  return roll(b.id, Math.floor(bonus * r()), r);
}
export function weighted(list, fn, r = Math.random) {
  let n = r() * sum(list, fn);
  return list.find((x) => (n -= fn(x)) <= 0) || list.at(-1);
}
