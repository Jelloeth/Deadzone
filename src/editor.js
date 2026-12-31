import { db as original, validate } from "./content/index.js";
import { db, D, register, start, roll, fresh, eligible } from "./economy.js";
import { affixes } from "./rules.js";
import { btn, $, esc, show, reset, icon, notify } from "./ui.js";
import { configure, gain, spawn } from "./combat.js";
import { capacity } from "./raid.js";
const stock = structuredClone(affixes);
let draft = { ...structuredClone(original), affixes: structuredClone(stock) },
  family = "weapons",
  idx = 0;
const key = "deadsector.author.1";
export function check(data) {
  let { affixes: traits, ...catalog } = data;
  let errors = validate(catalog);
  if (errors.length) return errors;
  if (
    !Array.isArray(traits) ||
    !traits.length ||
    !traits.some((t) => t.min == null || !t.min)
  )
    errors.push("Need baseline affixes");
  else {
    let test = structuredClone(catalog);
    for (let a of traits) {
      if (
        a.min !== undefined &&
        (!Number.isInteger(a.min) || a.min < 0 || a.min > 5)
      )
        errors.push("Invalid affix minimum");
      test.upgrades.push({
        id: a.id,
        name: a.name,
        mods: a.mods,
        max: 1,
        rarity: 0,
        branch: "affix",
        description: "validation",
      });
    }
    errors.push(...validate(test));
    if (traits.filter((a) => !a.min).length < 3)
      errors.push("Provide three unrestricted traits");
  }
  for (let id of [
    "pump",
    "vest",
    "ak47",
    "p9",
    "sling",
    "bomb",
    "industrial",
    "research",
    "hidden",
    "military",
    "medical",
  ])
    if (
      !Object.values(catalog)
        .flat()
        .some((o) => o.id === id)
    )
      errors.push("Required starter or table: " + id);
  return [...new Set(errors)];
}
export function loadCustom() {
  try {
    let data = JSON.parse(localStorage.getItem(key));
    if (data) apply(data);
  } catch (e) {
    notify(e.message);
  }
}
function apply(data) {
  let problems = check(data);
  if (problems.length) throw Error(problems.join("\n"));
  let { affixes: traits, ...catalog } = structuredClone(data);
  register(catalog);
  affixes.splice(0, affixes.length, ...traits);
  draft = data;
}
export function editor(launch) {
  reset();
  let a = draft[family],
    item = a[idx];
  const redraw = () => editor(launch);
  function update(fn) {
    try {
      let next = structuredClone(draft);
      next[family][idx] = JSON.parse($("textarea").value);
      let errors = check(next);
      if (errors.length) throw Error(errors.join("\n"));
      draft = next;
      fn(next);
    } catch (e) {
      $("#errors").textContent = e.message;
    }
  }
  let ui =
    '<article><h1>Catalog workshop</h1><div class="flex">' +
    Object.keys(draft)
      .map((k) =>
        btn(
          k,
          () => {
            family = k;
            idx = 0;
            redraw();
          },
          family === k ? "active" : "",
        ),
      )
      .join("") +
    '</div><div class="cols edit"><section class="panel"><select size="18">' +
    a
      .map(
        (o, i) =>
          "<option " +
          (i === idx ? "selected" : "") +
          ">" +
          esc(o.name) +
          "</option>",
      )
      .join("") +
    '</select><div class="flex">' +
    ["New", "Duplicate"]
      .map((t, j) =>
        btn(t, () => {
          let record = structuredClone(a[j ? idx : 0]);
          record.id += "Copy" + a.length;
          record.name = "New " + record.name;
          idx = a.push(record) - 1;
          redraw();
        }),
      )
      .join("") +
    '</div><p>New starts with a valid template. Validate edits before changing records. Apply to use the catalog on this browser.</p><input type="file" accept=".json"></section><section class="panel">' +
    icon(item) +
    '<textarea spellcheck="false">' +
    esc(JSON.stringify(item, null, 2)) +
    '</textarea><pre id="errors"></pre><div class="flex">' +
    btn("Validate & keep", () =>
      update(() => {
        redraw();
        notify("Valid draft");
      }),
    ) +
    btn("Apply", () =>
      update((d) => {
        apply(d);
        localStorage.setItem(key, JSON.stringify(d));
        redraw();
        notify("Saved locally");
      }),
    ) +
    btn("Export JSON", () =>
      update((d) => {
        let link = document.createElement("a");
        link.href = URL.createObjectURL(
          new Blob([JSON.stringify(d, null, 2)], { type: "application/json" }),
        );
        link.download = "sector.json";
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 2000);
      }),
    ) +
    btn(
      "Sandbox →",
      () =>
        update((d) => {
          apply(d);
          launch(db.maps[family === "maps" ? idx : 0], { debug: true });
        }),
      "primary",
    ) +
    "</div>" +
    btn("Restore bundled catalog", () => {
      localStorage.removeItem(key);
      location.reload();
    }) +
    btn("Return to game", () => {
      location.hash = "game";
      location.reload();
    }) +
    "</section></div></article>";
  show(ui);
  $("select").onchange = (e) => {
    idx = e.target.selectedIndex;
    redraw();
  };
  $("input").onchange = async (e) => {
    try {
      let data = JSON.parse(await e.target.files[0].text());
      let errors = check(data);
      if (errors.length) throw Error(errors.join("\n"));
      draft = data;
      idx = 0;
      redraw();
    } catch (e) {
      $("#errors").textContent = e.message;
    }
  };
}
export function tools(g, resume, back) {
  let html = "<h3>Range controls</h3>";
  for (let k of ["enemies", "weapons", "upgrades", "loot"]) {
    html +=
      '<div class="flex"><select id="' +
      k +
      '">' +
      db[k]
        .map((o) => '<option value="' + o.id + '">' + esc(o.name) + "</option>")
        .join("") +
      "</select>" +
      btn("Add " + k, () => {
        let d = D[$("#" + k).value];
        if (k === "enemies") spawn(g, d);
        if (k === "weapons") {
          g.kit.primary = fresh(d.id);
          delete g.ammo.primary;
          configure(g, "primary");
        }
        if (k === "upgrades") gain(g, d);
        if (k === "loot") g.bag.push(roll(d.id));
        capacity(g);
        resume();
      }) +
      "</div>";
  }
  return (
    html +
    btn("+5 minutes / level", () => {
      g.time += 300;
      g.xp = g.next;
      resume();
    }) +
    btn("Exit workshop raid", back)
  );
}
