import "./style.css";
import { base, sliders, bindSettings } from "./base.js";
import {
  btn,
  reset,
  show,
  row,
  bar,
  notify,
  esc,
  time,
  main,
  hud,
  $,
  kg,
  info,
  mods,
} from "./ui.js";
import {
  db,
  D,
  def,
  start,
  finish,
  value,
  weight,
  sum,
  insert,
  space,
  restock,
} from "./economy.js";
import { raid, step, take, capacity, search, tactical } from "./raid.js";
import { configure, gain, reload, heal } from "./combat.js";
import { draw } from "./render.js";
import { audio, sound } from "./audio.js";
import { editor, tools, loadCustom } from "./editor.js";
import { tiers } from "./rules.js";
const canvas = $("#world"),
  ctx = canvas.getContext("2d"),
  key = "deadsector.save.1";
let s,
  g,
  mode,
  input = { manual: false, aim: 0 },
  keys = new Set(),
  last = 0,
  box,
  sort = 0;
loadCustom();
try {
  s = JSON.parse(localStorage.getItem(key));
} catch {}
s ??= start();
if (db.merchants.some((m) => !s.stock[m.id])) restock(s);
let orphan = (i) => !D[i.id] || i.parts.some(orphan);
let missing = [...Object.values(s.kit), ...s.stash].some(orphan);
if (Object.values(s.stock).flat().some(orphan)) restock(s);
const save = () => {
  try {
    localStorage.setItem(key, JSON.stringify(s));
  } catch {
    notify("Local storage unavailable • session only");
  }
};
function home() {
  g = null;
  mode = "base";
  hud.hidden = canvas.hidden = true;
  main.className = "";
  if (location.hash === "#editor") editor(launch);
  else if (missing)
    show(
      '<article><h1>Catalog required</h1><p>This save uses custom items. Restore the matching JSON in the <a href="#editor">workshop</a> and reload. Your save remains intact.</p></article>',
    );
  else base(s, save, launch);
}
window.onhashchange = home;
function launch(map, opts) {
  audio(s);
  g = raid(opts.debug ? start() : s, map, { ...opts, sound, notify });
  hud.innerHTML = "";
  input.manual = false;
  canvas.hidden = hud.hidden = false;
  canvas.width = innerWidth;
  canvas.height = innerHeight;
  resume();
  if (g.debug) pause();
}
function resume() {
  mode = "run";
  main.hidden = true;
  main.innerHTML = "";
  last = performance.now();
  keys.clear();
  input.down = input.click = false;
}
function modal(name, html, wide = false) {
  mode = name;
  main.className = "overlay";
  show(
    '<section class="panel modal ' +
      (wide ? "large" : "") +
      '">' +
      html +
      "</section>",
  );
}
function pause() {
  reset();
  modal(
    "pause",
    "<small>" +
      esc(g.map.name) +
      " / " +
      time(g.time) +
      "</small><h1>Paused</h1><p>WASD move • Shift sprint • E search • Q aim • R reload • 1–3 weapons • Space tactical • Tab inventory • X delay exit</p>" +
      sliders(s) +
      (g.debug ? tools(g, resume, home) : "") +
      '<div class="flex">' +
      btn("Resume", resume, "primary") +
      btn("Inventory", () => inventory()) +
      btn("Abandon", () => {
        reset();
        modal(
          "confirm",
          "<h2>Abandon raid?</h2><p>This counts as a death.</p>" +
            btn("Return", pause) +
            btn("Confirm loss", () => end(false)),
        );
      }) +
      "</div>",
  );
  bindSettings(s, () => {
    g.reduced = s.reduced;
    save();
  });
}
function consumeField(i) {
  let type = def(i).category;
  if (type === "medical") {
    heal(g, 26);
    delete g.p.status.bleed;
  }
  if (type === "food") {
    heal(g, 8);
    g.stamina = 100 * (1 + g.m.stamina);
  }
  if (!--i.n) g.bag.splice(g.bag.indexOf(i), 1);
  capacity(g);
  inventory(box);
}
function inventory(b = null) {
  box = b;
  reset();
  function transfer(i) {
    if (!take(g, b, i)) notify("Backpack full or over weight");
    inventory(b);
  }
  let a = [...g.bag].sort((a, b) =>
    sort ? value(b) / weight(b) - value(a) / weight(a) : value(b) - value(a),
  );
  modal(
    "bag",
    '<div class="between"><h2>Field inventory</h2>' +
      btn("Resume / Esc", resume, "primary") +
      "</div><p>" +
      a.length +
      " / " +
      g.limit +
      " slots &nbsp; • &nbsp; " +
      kg(g.load) +
      " / " +
      kg(g.max) +
      " &nbsp; • &nbsp; " +
      sum(a, value) +
      " CR &nbsp; • &nbsp; " +
      g.scrap +
      " scrap</p>" +
      bar(g.load, g.max) +
      '<div class="flex">' +
      a
        .filter((i) => ["medical", "food"].includes(def(i).category))
        .map((i) =>
          btn(
            "Use " +
              esc(def(i).name) +
              " / " +
              (def(i).category === "medical"
                ? "+26 HP • stop bleed"
                : "+8 HP • stamina"),
            () => consumeField(i),
          ),
        )
        .join("") +
      '</div><div class="dual"><div><div class="between"><small>Click to discard</small>' +
      btn(sort ? "CR/kg" : "Value", () => {
        sort = 1 - sort;
        inventory(b);
      }) +
      "</div>" +
      a
        .map((i) =>
          row(
            i,
            () => {
              g.bag.splice(g.bag.indexOf(i), 1);
              capacity(g);
              inventory(b);
            },
            "",
            sort ? Math.round(value(i) / weight(i)) + "/kg" : value(i) + " CR",
          ),
        )
        .join("") +
      "</div><div>" +
      (b
        ? '<div class="between"><small>' +
          esc(D[b.table].name) +
          "</small>" +
          btn("Take all / E", takeAll, "active") +
          "</div>" +
          b.items
            .map((i) =>
              row(
                i,
                () => transfer(i),
                kg(weight(i)) +
                  " • " +
                  Math.round(value(i) / weight(i)) +
                  " CR/kg",
                value(i) + " CR",
              ),
            )
            .join("")
        : "<small>Weapons • click to switch</small>" +
          ["primary", "secondary", "sidearm"]
            .filter((k) => g.kit[k])
            .map((k) =>
              row(
                g.kit[k],
                () => {
                  configure(g, k);
                  capacity(g);
                  resume();
                },
                k,
              ),
            )
            .join("") +
          "<h3>Adaptations</h3>" +
          Object.entries(g.ranks)
            .map(([id, n]) => "<p>" + esc(D[id].name) + " ×" + n + "</p>")
            .join("")) +
      "</div></div>",
    true,
  );
}
function takeAll() {
  for (let i of [...box.items]) take(g, box, i);
  if (box.items.length) {
    notify("Some items exceed capacity");
    inventory(box);
  } else resume();
}
function end(won) {
  g.cargoValue = sum(g.bag, value);
  if (!g.debug) {
    s.jobs[1] += g.mutants;
    s.jobs[2] += g.research || 0;
    finish(s, g, won);
    save();
  }
  reset();
  modal(
    "result",
    "<small>" +
      esc(g.map.name) +
      " / After action</small><h1>" +
      (won ? "Extracted" : "Signal lost") +
      "</h1><p>" +
      time(g.time) +
      " &nbsp; • &nbsp; " +
      g.kills +
      " kills &nbsp; • &nbsp; Level " +
      g.level +
      "</p><p>" +
      (won
        ? g.cargoValue +
          " CR in cargo • " +
          g.reward +
          " bounty • " +
          g.scrap +
          " scrap" +
          (s.stash.length > space(s)
            ? " • Storage overflow, free space before next deployment"
            : "")
        : "Cargo lost. Equipment damaged." +
          (g.risk ? " Uninsured gear forfeited." : "")) +
      "</p>" +
      btn(g.debug ? "Workshop" : "Return to hideout", home, "primary"),
  );
}
function level() {
  reset();
  sound("level");
  modal(
    "level",
    "<small>Level " +
      g.level +
      ' / Select one field adaptation</small><h2>Adapt to survive</h2><div class="dual">' +
      g.offers
        .map((u) =>
          btn(
            "<small>" +
              esc(u.branch) +
              " • " +
              tiers[u.rarity] +
              "</small><h3>" +
              esc(u.name) +
              " " +
              ((g.ranks[u.id] || 0) + 1) +
              "/" +
              u.max +
              "</h3><p>" +
              esc(u.description) +
              "</p>",
            () => {
              gain(g, u);
              capacity(g);
              resume();
            },
            "choice t" + u.rarity,
          ),
        )
        .join("") +
      "</div>",
    true,
  );
}
window.onkeydown = (e) => {
  if (!g || e.repeat) return;
  let k = e.code;
  keys.add(k);
  if (["Tab", "Space"].includes(k)) e.preventDefault();
  if (mode !== "run") {
    if (mode === "bag" && box && k === "KeyE") takeAll();
    if (
      ["bag", "pause", "confirm"].includes(mode) &&
      ["Escape", "Tab"].includes(k)
    )
      resume();
    return;
  }
  if (k === "Escape") pause();
  if (k === "Tab") inventory();
  if (k === "KeyE" && g.near && search(g, g.near)) inventory(g.near);
  if (k === "KeyQ") input.manual = !input.manual;
  if (k === "KeyR") reload(g);
  if (k === "Space") tactical(g);
  if (k === "KeyF" && g.built.includes(2) && !g.medical) {
    heal(g, 45);
    g.medical = 90;
  }
  if (["Digit1", "Digit2", "Digit3"].includes(k)) {
    configure(g, ["primary", "secondary", "sidearm"][+k.at(-1) - 1]);
    capacity(g);
  }
};
window.onkeyup = (e) => keys.delete(e.code);
window.onblur = () => {
  keys.clear();
  if (mode === "run") pause();
};
window.onmousemove = (e) =>
  (input.aim = Math.atan2(
    e.clientY - innerHeight / 2,
    e.clientX - innerWidth / 2,
  ));
canvas.onmousedown = () => (input.down = input.click = true);
window.onmouseup = () => (input.down = false);
window.onresize = () => {
  canvas.width = innerWidth;
  canvas.height = innerHeight;
};
function status() {
  let p = g.p,
    w = p.weapon;
  hud.innerHTML =
    '<div class="vitals"><b>' +
    Math.ceil(p.hp) +
    " / " +
    Math.round(p.maxHp) +
    " HP " +
    (p.shield ? " +" + Math.round(p.shield) : "") +
    "</b> &nbsp; RAD " +
    Math.floor(g.rad) +
    "% " +
    bar(p.hp, p.maxHp, "hp") +
    bar(g.stamina, 100 + 100 * g.m.stamina, "stam") +
    "<small>" +
    esc(g.danger + " " + Object.keys(p.status).join(" ")) +
    '</small></div><div class="clock">' +
    time(g.time) +
    "<small>LV " +
    g.level +
    " &nbsp; / &nbsp; " +
    g.kills +
    " KILLS</small>" +
    bar(g.xp, g.next) +
    '</div><div class="mission"><small>' +
    esc(g.map.name) +
    "</small>" +
    (g.beacon && g.time < 90
      ? "Lift in " + time(90 - g.time)
      : g.time < 180
        ? "Gate opens in " + time(180 - g.time)
        : "West gate online") +
    '<small>Esc pause • Tab bag</small></div><div class="weapon"><b>' +
    esc(w.name) +
    " &nbsp; " +
    (g.reload
      ? "RELOAD " + g.reload.toFixed(1)
      : g.ammo[g.slot] + " / " + g.mag) +
    "</b><br>Q " +
    (input.manual ? "MANUAL" : "AUTO") +
    " &nbsp; SPACE " +
    (g.tactical
      ? Math.ceil(g.tactical) + "s"
      : esc((g.kit.utility && def(g.kit.utility).active) || "EMPTY")) +
    " &nbsp; " +
    kg(g.load) +
    "</div>" +
    (g.inside
      ? '<div class="notice">EVAC ' +
        (g.duration - g.extract).toFixed(1) +
        "s • Hold X to stay" +
        bar(g.extract, g.duration) +
        "</div>"
      : "");
}
function frame(now) {
  if (mode === "run") {
    let dt = Math.min(0.09, (now - last) / 1000),
      h = (k) => +keys.has(k);
    Object.assign(input, {
      x: h("KeyD") - h("KeyA"),
      y: h("KeyS") - h("KeyW"),
      run: h("ShiftLeft") || h("ShiftRight"),
      hold: h("KeyX"),
    });
    while (dt > 0 && mode === "run") {
      let d = Math.min(dt, 1 / 45),
        out = step(g, input, d);
      dt -= d;
      if (out === "level") level();
      else if (out) end(out === "win");
    }
    draw(ctx, g, canvas.width, canvas.height);
    if (now - (g.lastHud || 0) > 70 || !hud.innerHTML) {
      status();
      g.lastHud = now;
    }
  }
  last = now;
  requestAnimationFrame(frame);
}
home();
requestAnimationFrame(frame);
