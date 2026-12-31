// Pure validation for game boot, authoring, and JSON round trips.
const words = (s) => s.split(" ");
const one = (s) => (x) => words(s).includes(x);
const record = (x) => !!x && typeof x === "object" && !Array.isArray(x);
const text = (x) => typeof x === "string" && !!x.trim();
const label = (x) => text(x) && !/[<>]/.test(x);
const list = (f) => (x) => Array.isArray(x) && x.length > 0 && x.every(f);
const optional = (f) => (x) => x === undefined || f(x);
const num =
  (lo = 0, hi = 1e6) =>
  (x) =>
    Number.isFinite(x) && x >= lo && x <= hi;
const int =
  (lo = 0, hi) =>
  (x) =>
    Number.isInteger(x) && num(lo, hi)(x);
const positive = num(0.000001);
const group = one(
  "pistol smg shotgun rifle battle dmr sniper lmg improvised melee launcher experimental",
);
const category = one(
  "electronics industrial mechanical medical science personal documents military household valuables specimens artifacts food materials",
);
const color = (x) => text(x) && /^#[0-9a-f]{6}$/i.test(x);
const status = one(" bleed burn poison shock");
const rates = words(
  "damage rate reload range accuracy mag speed stamina resist heal cooldown extract crit critDamage blast knock xp luck dodge leech close far low still toxic elite sprint ramp burn poison bleed shock execute",
);
const flat = words(
  "armor capacity detect hp regen wave trail trap shield haste thorns aura drone scavenge bounty ap",
);
const counts = words(
  "slots pierce pellets ricochet quickdraw frag chain revive burst",
);
const mods = (x) =>
  record(x) &&
  Object.entries(x).every(([key, v]) =>
    rates.includes(key)
      ? num(-0.8, 8)(v)
      : flat.includes(key)
        ? num(-50, 5000)(v)
        : counts.includes(key) && int(0, 50)(v),
  );
const item = { value: int(1), weight: positive, rarity: int(0, 5) };
const schema = {
  weapons: {
    ...item,
    group,
    damage: positive,
    rate: num(0.01, 100),
    mag: int(1, 5000),
    reload: num(),
    spread: num(0, 6.29),
    range: positive,
    pierce: int(),
    pellets: int(1, 100),
    ap: num(),
    kick: num(),
    blast: num(),
    status,
    auto: (x) => typeof x === "boolean",
    mods: optional(mods),
  },
  equipment: {
    ...item,
    slot: one("head body rig pack boots utility artifact"),
    mods,
    active: optional(one("grenade pulse heal mine dash")),
  },
  attachments: {
    ...item,
    groups: list(group),
    slot: one("optic muzzle magazine stock grip ammo module"),
    mods,
  },
  loot: {
    ...item,
    category,
    description: text,
    tags: list(text),
    icon: category,
    stack: int(1),
  },
  tables: {
    categories: list(category),
    weights: optional(list(positive)),
    gear: num(0, 1),
  },
  merchants: {
    categories: list(category),
    stock: list(text),
    buy: num(0.01, 0.9),
    sell: num(1, 10),
  },
  maps: {
    color,
    layout: one("factory town forest lab base"),
    tables: list(text),
    enemies: list(text),
    boss: text,
    hazards: list(one("gas water radiation electric gravity spill rubble")),
    difficulty: num(0.1, 5),
    description: text,
  },
  enemies: {
    faction: one("mutant human anomaly"),
    behavior: one(
      "rush pack burrow spit regen swarm tank gun flank shield snipe grenade distort spread charge",
    ),
    hp: positive,
    speed: positive,
    damage: positive,
    armor: num(),
    range: positive,
    delay: positive,
    radius: num(1, 45),
    color,
    status,
    resist: optional(status),
    boss: optional(one("nova salvo brood quake beam")),
    min: optional(num()),
  },
  upgrades: {
    description: text,
    branch: label,
    max: int(1, 100),
    rarity: int(0, 5),
    mods,
    requires: optional((x) => Array.isArray(x) && x.every(text)),
    excludes: optional((x) => Array.isArray(x) && x.every(text)),
  },
};
export function validate(db) {
  if (!record(db)) return ["Expected a catalog object"];
  const errors = [],
    ids = new Set();
  for (const key of Object.keys(db))
    if (!Object.hasOwn(schema, key)) errors.push("Unknown catalog " + key);
  for (const [family, fields] of Object.entries(schema)) {
    const rows = db[family];
    if (!Array.isArray(rows) || !rows.length) {
      errors.push("Missing or empty " + family);
      continue;
    }
    rows.forEach((row, i) => {
      const path = family + "[" + i + "]";
      if (!record(row)) {
        errors.push(path + " expected an object");
        return;
      }
      const { id, name } = row;
      if (
        !text(id) ||
        !/^[a-z][a-zA-Z0-9]*$/.test(id) ||
        id in Object.prototype
      ) {
        errors.push(path + " invalid id");
        return;
      }
      if (ids.has(id)) errors.push("Duplicate id " + id);
      ids.add(id);
      if (!label(name)) errors.push(id + " needs a plain text name");
      for (const [field, valid] of Object.entries(fields))
        if (!valid(row[field]))
          errors.push(
            id +
              " invalid " +
              field +
              (field === "mods"
                ? " (unknown modifier or invalid magnitude)"
                : ""),
          );
      for (const key of Object.keys(row))
        if (
          !["id", "name", "description"].includes(key) &&
          !Object.hasOwn(fields, key)
        )
          errors.push(id + " unknown field " + key);
      if (row.description !== undefined && !text(row.description))
        errors.push(id + " invalid description");
    });
  }
  if (errors.length) return errors;
  const find = (family, id) => db[family].find((x) => x.id === id);
  function refs(source, targets, ...families) {
    for (const id of targets)
      if (!families.some((k) => find(k, id)))
        errors.push(source + " missing " + families.join("/") + " " + id);
  }
  refs("Initial kit", ["p9", "pump", "ak47"], "weapons");
  refs("Initial kit", ["sling", "bomb", "vest"], "equipment");
  if (find("weapons", "p9")?.group !== "pistol")
    errors.push("p9 must remain a pistol");
  for (const [id, slot] of Object.entries({
    sling: "pack",
    bomb: "utility",
    vest: "body",
  })) {
    if (find("equipment", id)?.slot !== slot)
      errors.push(id + " must retain slot " + slot);
  }
  refs(
    "Field caches",
    ["industrial", "research", "hidden", "military", "medical"],
    "tables",
  );
  if (!db.enemies.some((x) => x.behavior === "swarm" && !x.boss))
    errors.push("Missing swarm for brood attack");
  for (const f of ["mutant", "human"])
    if (!db.enemies.some((x) => x.faction === f && !x.boss))
      errors.push("Missing encounter faction " + f);
  for (const w of db.weapons)
    if (!w.reload && w.group !== "melee")
      errors.push(w.id + " needs nonzero reload");
  for (const e of db.equipment)
    if ((e.slot === "utility") !== !!e.active)
      errors.push(e.id + " active skill must match utility slot");
  for (const a of db.attachments)
    if (!db.weapons.some((w) => a.groups.includes(w.group)))
      errors.push(a.id + " has no compatible weapons");
  for (const t of [...db.tables, ...db.merchants]) {
    if (t.weights && t.weights.length !== t.categories.length)
      errors.push(t.id + " weights length mismatch");
    for (const c of t.categories)
      if (!db.loot.some((x) => x.category === c))
        errors.push(t.id + " empty loot category " + c);
  }
  for (const m of db.merchants)
    refs(m.id, m.stock, "equipment", "weapons", "attachments");
  const fieldTables = new Set([
    "industrial",
    "research",
    "hidden",
    "military",
    "medical",
    ...db.maps.flatMap((m) => m.tables),
  ]);
  for (const c of words(
    "materials mechanical medical military documents industrial electronics science specimens",
  )) {
    if (
      !db.tables.some(
        (t) => fieldTables.has(t.id) && t.gear < 1 && t.categories.includes(c),
      )
    )
      errors.push("No field source for " + c);
  }
  for (const m of db.maps) {
    refs(m.id, m.tables, "tables");
    refs(m.id, m.enemies, "enemies");
    if (!find("enemies", m.boss)?.boss)
      errors.push(m.id + " invalid boss " + m.boss);
    const pool = m.enemies.map((id) => find("enemies", id));
    if (pool.some((e) => e?.boss)) errors.push(m.id + " boss in ordinary pool");
    if (!pool.some((e) => e && !e.min))
      errors.push(m.id + " no starting enemies");
  }
  for (const u of db.upgrades) {
    refs(u.id, [...(u.requires || []), ...(u.excludes || [])], "upgrades");
    if (!Object.keys(u.mods).length) errors.push(u.id + " missing effect");
    const pending = [u.id],
      all = new Set();
    while (pending.length) {
      const key = pending.pop();
      if (all.has(key)) continue;
      all.add(key);
      const dependencies = find("upgrades", key)?.requires || [];
      if (dependencies.includes(u.id)) {
        errors.push(u.id + " circular prerequisite");
        break;
      }
      pending.push(...dependencies);
    }
    for (const key of all)
      if (find("upgrades", key)?.excludes?.some((k) => all.has(k)))
        errors.push(u.id + " incompatible prerequisites");
  }
  return errors;
}
