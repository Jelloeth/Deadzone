import { D, def, label, weight, value, stats } from "./economy.js";
import { tiers } from "./rules.js";
import { iconCanvas, heroCanvas } from "./render.js";
import { sound } from "./audio.js";
export const $ = (s) => document.querySelector(s),
  main = $("main"),
  hud = $("#hud");
export const esc = (x) =>
  String(x)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
export const time = (n) =>
  [Math.floor(n / 60), Math.floor(n % 60)]
    .map((x) => String(Math.max(0, x)).padStart(2, "0"))
    .join(":");
let actions = [],
  timer,
  icons = new Map();
export function notify(t) {
  $("aside").textContent = t;
  clearTimeout(timer);
  timer = setTimeout(() => ($("aside").textContent = ""), 3100);
}
export function btn(t, fn, c = "", title = "") {
  return (
    '<button class="' +
    c +
    '" title="' +
    esc(title) +
    '" data-i="' +
    (actions.push(fn) - 1) +
    '">' +
    t +
    "</button>"
  );
}
export function reset() {
  actions = [];
}
main.onclick = (e) => {
  let b = e.target.closest("button");
  if (b) {
    sound("ui");
    actions[b.dataset.i]?.();
  }
};
export function show(html, layout) {
  main.innerHTML = html;
  main.hidden = false;
  if (layout) {
    let banner = heroCanvas(1440, 480, layout);
    $(".hero").prepend(banner);
  }
}
export const icon = (b) => {
  let key = JSON.stringify([b.id, b.group, b.slot, b.icon]);
  if (!icons.has(key)) icons.set(key, iconCanvas(b, 96).toDataURL());
  return '<img src="' + icons.get(key) + '" alt="">';
};
export const kg = (n) => Number(n.toFixed(2)) + " kg";
export const mods = (m) =>
  Object.entries(m || {})
    .map(([k, v]) => k + " " + (v > 0 ? "+" : "") + Number(v.toFixed(3)))
    .join(" • ");
export function info(i) {
  let b = def(i);
  return [
    label(i),
    tiers[i.tier] + " " + (b.group || b.category || b.slot) + " / " + i.origin,
    b.description,
    b.group &&
      [
        b.damage + " dmg × " + b.pellets,
        b.rate + "/s",
        b.auto ? "auto" : "semi",
        b.mag + " mag",
        b.reload + "s reload",
        b.range / 10 + "m range",
        b.spread + " spread",
        b.pierce + " pierce",
        b.ap + " AP",
        b.kick + " kick",
        b.blast + " blast",
        b.status,
      ].join(" · "),
    b.active,
    b.groups?.join(" / "),
    mods(stats(i)),
    b.tags?.join(" / "),
    b.stack && "Stack " + i.n + "/" + b.stack,
    "Condition " +
      i.condition +
      "% • " +
      kg(weight(i)) +
      " • " +
      value(i) +
      " cr • " +
      Math.round(value(i) / weight(i)) +
      " cr/kg",
    i.parts.map(label).join(", "),
  ]
    .filter(Boolean)
    .join("\n");
}
export function row(i, fn, sub = "", end = "", c = "") {
  if (!i)
    return btn(
      '<span class="empty">+</span><span><small>' +
        sub +
        "</small>Vacant</span>",
      fn,
      "row " + c,
    );
  return btn(
    icon(def(i)) +
      "<span><small>" +
      esc(sub || def(i).category || def(i).group || def(i).slot) +
      "</small>" +
      (i.star ? "◆ " : "") +
      esc(label(i)) +
      (i.n > 1 ? " ×" + i.n : "") +
      "</span><em>" +
      (end || kg(weight(i))) +
      "</em>",
    fn,
    "row t" + i.tier + " " + c,
    info(i),
  );
}
export const bar = (v, max, c = "") =>
  '<div class="bar ' +
  c +
  '"><i style="width:' +
  Math.max(0, Math.min(100, (v / max) * 100)) +
  '%"></i></div>';
