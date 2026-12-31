import {
  db,
  D,
  pick,
  def,
  weight,
  value,
  price,
  trade,
  repair,
  consume,
  space,
  insert,
  start,
  sum,
  stats,
  label,
  fresh,
} from "./economy.js";
import { facilities, contracts, tiers } from "./rules.js";
import {
  btn,
  reset,
  show,
  esc,
  info,
  icon,
  row,
  kg,
  notify,
  $,
  bar,
  main,
} from "./ui.js";
import { audio } from "./audio.js";
import { raid } from "./raid.js";
let page = 0,
  index = 0,
  shop = 0,
  selected,
  risk = false,
  night = false,
  sort = 0,
  category = "",
  s,
  save,
  launch;
const slots = [
  "primary",
  "secondary",
  "sidearm",
  "head",
  "body",
  "rig",
  "pack",
  "boots",
  "utility",
  "artifact",
];
const pages = ["Deployment", "Loadout", "Market", "Hideout", "Controls"];
export function base(state, persist, run) {
  s = state;
  save = persist;
  launch = run;
  page = 0;
  selected = null;
  render();
}
function change(i) {
  page = i;
  selected = null;
  category = "";
  render();
}
function select(i) {
  selected = i;
  render();
}
function act(fn) {
  fn();
  save();
  render();
}
function render() {
  reset();
  let scroll = $(".scroll")?.scrollTop || 0;
  let top =
    "<header><strong><i></i> DEAD <b>SECTOR</b></strong><nav>" +
    pages
      .map((x, i) => btn(x, () => change(i), page === i ? "on" : ""))
      .join("") +
    "</nav><div><small>Balance</small><b>" +
    s.cash.toLocaleString() +
    " CR</b></div></header>";
  let body = [deployment, loadout, market, hideout, settings][page]();
  show(
    "<article>" +
      top +
      body +
      "<footer><span>QZ–04 &nbsp; / &nbsp; SOUTH CORDON &nbsp; • &nbsp; 2046</span><span>" +
      s.wins +
      " EVACS &nbsp; / &nbsp; " +
      s.runs +
      " SORTIES</span></footer></article>",
    page === 0 ? db.maps[index].layout : null,
  );
  if ($(".scroll")) $(".scroll").scrollTop = scroll;
  if (page === 4) bindSettings(s, save);
}
function deployment() {
  let m = db.maps[index],
    g = raid(s, m);
  return (
    '<div class="title"><div><small>01 &nbsp; / &nbsp; Operations</small><h1>Deployment</h1></div><span class="green">● &nbsp; SAFE ZONE</span></div><div class="cols"><section><div class="hero"><div><small>SECTOR &nbsp; 0' +
    (index + 1) +
    " &nbsp; / &nbsp; " +
    (night ? "23:40" : "06:15") +
    " LOCAL</small><h2>" +
    esc(m.name) +
    "</h2><p>" +
    esc(m.description) +
    '</p><span class="tag">THREAT ×' +
    m.difficulty.toFixed(2) +
    "</span> " +
    m.hazards.map((h) => '<span class="tag">' + h + "</span>").join(" ") +
    '</div></div><div class="zones">' +
    db.maps
      .map((x, i) =>
        btn(
          "<small>0" + (i + 1) + "</small>" + esc(x.name),
          () => {
            index = i;
            render();
          },
          index === i ? "active" : "",
        ),
      )
      .join("") +
    '</div><div class="panel"><small>Extraction routes &nbsp; / &nbsp; Hold ground for 7 seconds</small><div class="routes"><div>West gate <b>03:00</b></div><div>Rail lift <b>01:30 • Beacon 84 m E</b></div><div>North pier <b>15:00</b></div></div><p>Move with WASD. Auto-fire is on. Search with E, sprint with Shift and use equipment with Space. Esc pauses.</p></div></section><section class="panel stack"><div class="between"><small>Field kit &nbsp; / &nbsp; ' +
    kg(g.load) +
    "</small>" +
    btn("Edit ↗", () => change(1), "link") +
    "</div>" +
    ["primary", "sidearm", "pack", "utility"]
      .map((k) =>
        row(
          s.kit[k],
          () => {
            page = 1;
            select(s.kit[k]);
          },
          k,
          s.kit[k]?.condition + "%",
        ),
      )
      .join("") +
    "<p>" +
    Math.round(g.p.maxHp) +
    " HP &nbsp; / &nbsp; " +
    g.m.armor.toFixed(1) +
    " ARM &nbsp; / &nbsp; " +
    kg(g.max) +
    ' CARRY</p><div class="spacer"></div>' +
    btn(
      (risk ? "▣" : "□") + " &nbsp; High risk • better loot",
      () => {
        risk = !risk;
        render();
      },
      risk ? "active" : "",
    ) +
    (risk
      ? '<small class="red">Death loses uninsured gear except sidearm</small>'
      : "") +
    (s.built.includes(6)
      ? btn((night ? "▣" : "□") + " Night patrol", () => {
          night = !night;
          render();
        })
      : "") +
    btn(
      "Deploy &nbsp; →",
      () =>
        s.stash.length > space(s)
          ? notify("Stash overflow • sell or dismantle excess cargo")
          : launch(m, { risk, night }),
      "primary",
    ) +
    "</section></div>"
  );
}
function inventory() {
  let a = s.stash.filter(
    (i) =>
      !category ||
      (def(i).category || def(i).group || def(i).slot) === category,
  );
  let m = db.merchants[shop];
  a.sort((a, b) =>
    sort === 1
      ? value(b) - value(a)
      : sort === 2
        ? value(b) / weight(b) - value(a) / weight(a)
        : label(a).localeCompare(label(b)),
  );
  let cats = [
    ...new Set(
      s.stash.map((i) => def(i).category || def(i).group || def(i).slot),
    ),
  ];
  return (
    '<section class="panel"><small>Stash • ' +
    s.stash.length +
    " / " +
    space(s) +
    '</small><div class="flex">' +
    btn(["Name", "Value", "CR / kg"][sort], () => {
      sort = (sort + 1) % 3;
      render();
    }) +
    btn((category || "All types") + " ›", () => {
      category = cats[cats.indexOf(category) + 1] || "";
      render();
    }) +
    '</div><div class="scroll">' +
    (a
      .map((i) =>
        row(
          i,
          () => select(i),
          "",
          page === 2
            ? price(s, m, i) + " CR"
            : sort === 2
              ? Math.round(value(i) / weight(i)) + "/kg"
              : value(i) + " CR",
          selected === i ? "active" : "",
        ),
      )
      .join("") || "<p>No matching items</p>") +
    "</div></section>"
  );
}
function equip(i, k) {
  if (k === "artifact" && !s.built.includes(7))
    return notify("Requires research station");
  s.stash.splice(s.stash.indexOf(i), 1);
  if (s.kit[k]) s.stash.push(s.kit[k]);
  s.kit[k] = i;
}
function detail() {
  let i = selected,
    m = db.merchants[shop];
  if (!i)
    return '<section class="panel"><small>Inspection</small><p>Select equipment to inspect attributes and manage it here.</p></section>';
  let b = def(i),
    k = slots.find((k) => s.kit[k] === i),
    held = s.stash.includes(i);
  let html =
    '<section class="panel stack detail">' +
    icon(b) +
    '<div class="spec">' +
    esc(info(i)) +
    "</div>";
  const action = (t, fn, c = "") => (html += btn(t, () => act(fn), c));
  if (page === 2) {
    let cost = price(s, m, i, !held);
    action(
      (held ? "Sell" : "Buy") + " • " + cost + " CR",
      () => {
        if (trade(s, m, i, !held)) selected = null;
        else notify("Check funds, protection and stash space");
      },
      "primary",
    );
  } else {
    if (k && k !== "sidearm")
      action("Unequip", () => {
        if (insert(s.stash, i, space(s))) delete s.kit[k];
        else notify("Stash full");
      });
    if (held) {
      let old = s.kit[b.group ? "primary" : b.slot];
      if (old && !b.groups) {
        let delta = weight(i) - weight(old);
        html +=
          "<small>Compared with " +
          esc(label(old)) +
          "</small><div>" +
          (delta > 0 ? "+" : "") +
          kg(delta);
        if (b.group)
          html +=
            " • " +
            Math.round(
              b.damage * b.pellets * b.rate -
                def(old).damage * def(old).pellets * def(old).rate,
            ) +
            " base DPS Δ";
        let before = stats(old),
          after = stats(i);
        html +=
          "<p>" +
          Object.keys({ ...before, ...after })
            .map((k) => {
              let n = (after[k] || 0) - (before[k] || 0);
              return k + " " + (n > 0 ? "+" : "") + Number(n.toFixed(2));
            })
            .join(" • ") +
          "</p></div>";
      }
      let choices = b.group
        ? ["primary", "secondary", ...(b.group === "pistol" ? ["sidearm"] : [])]
        : b.groups
          ? []
          : b.slot
            ? [b.slot]
            : [];
      for (let slot of choices)
        action(
          "Equip / " +
            slot +
            (s.kit[slot]
              ? " • " + (value(i) - value(s.kit[slot])) + " CR Δ"
              : ""),
          () => equip(i, slot),
          "active",
        );
      if (b.groups) {
        html += "<small>Install on compatible weapon</small>";
        for (let slot of slots) {
          let j = s.kit[slot];
          if (j && b.groups.includes(def(j).group))
            action(slot + " / " + def(j).name, () => {
              if (
                j.parts.length >= 1 + Number(s.built.includes(3)) ||
                j.parts.some((p) => def(p).slot === b.slot)
              )
                return notify("Mount occupied • remove a part first");
              j.parts.push(i);
              s.stash.splice(s.stash.indexOf(i), 1);
              selected = j;
            });
        }
      }
      action(i.star ? "Unprotect" : "Protect", () => (i.star = !i.star));
      if (!i.star)
        action("Dismantle • +" + Math.ceil(value(i) / 110) + " scrap", () => {
          s.scrap += Math.ceil(value(i) / 110);
          s.stash.splice(s.stash.indexOf(i), 1);
          selected = null;
        });
    }
    for (let part of i.parts)
      action("Remove " + label(part), () => {
        if (insert(s.stash, part, space(s)))
          i.parts.splice(i.parts.indexOf(part), 1);
      });
    if (i.condition < 100) {
      let n = repair(s, i);
      action("Repair • " + n + " CR / " + Math.ceil(n / 20) + " scrap", () => {
        if (s.scrap >= Math.ceil(n / 20)) s.scrap -= Math.ceil(n / 20);
        else if (s.cash >= n) s.cash -= n;
        else return notify("Insufficient funds");
        i.condition = 100;
      });
    }
    if (k && k !== "sidearm" && !i.insured) {
      let n = Math.ceil(value(i) * 0.14);
      action("Insure next raid • " + n + " CR", () => {
        if (s.cash >= n) {
          s.cash -= n;
          i.insured = true;
        } else notify("Insufficient funds");
      });
    }
    if (i.insured) html += "<small>Insured</small>";
  }
  return html + "</section>";
}
function loadout() {
  return (
    '<h1>Loadout</h1><div class="trio"><section class="panel"><small>Equipped / ' +
    s.scrap +
    " scrap</small>" +
    slots
      .map((k) =>
        row(
          s.kit[k],
          () => select(s.kit[k]),
          k,
          s.kit[k]?.condition + "%",
          selected && selected === s.kit[k] ? "active" : "",
        ),
      )
      .join("") +
    "</section>" +
    inventory() +
    detail() +
    "</div>"
  );
}
function market() {
  let m = db.merchants[shop],
    stock = s.stock[m.id],
    cat = m.categories[0];
  return (
    '<h1>Market</h1><div class="flex">' +
    db.merchants
      .map((x, i) =>
        btn(
          esc(x.name),
          () => {
            shop = i;
            select(null);
          },
          i === shop ? "active" : "",
        ),
      )
      .join("") +
    '</div><div class="trio">' +
    inventory() +
    '<section class="panel"><small>Rep ' +
    (s.rep[m.id] || 0) +
    " / Demand</small><p>" +
    esc(m.categories.join(", ")) +
    "</p>" +
    stock
      .map((i) =>
        row(
          i,
          () => select(i),
          "",
          price(s, m, i, true) + " CR",
          selected === i ? "active" : "",
        ),
      )
      .join("") +
    (stock.length
      ? btn("Barter 3 " + cat + " + 12 scrap for first item", () =>
          act(() => {
            if (
              s.scrap < 12 ||
              s.stash.length >= space(s) ||
              !consume(s, cat, 3, true)
            )
              return notify("Missing goods, scrap or space");
            s.scrap -= 12;
            s.stash.push(stock.shift());
            selected = null;
          }),
        )
      : "") +
    "</section>" +
    detail() +
    "</div>"
  );
}
function hideout() {
  return (
    '<h1>Hideout</h1><div class="cols"><section class="panel"><small>Facilities • ' +
    s.built.length +
    " / 8</small>" +
    facilities
      .map(([name, cat, desc], i) =>
        btn(
          "<span>" +
            name +
            "<small>" +
            desc +
            "</small></span><b>" +
            (s.built.includes(i) ? "ONLINE" : "650 CR + 1 " + cat) +
            "</b>",
          () =>
            act(() => {
              if (s.built.includes(i)) return;
              if (s.cash < 650 || !consume(s, cat, 1, true))
                return notify("Requires 650 CR and unprotected " + cat);
              s.cash -= 650;
              s.built.push(i);
            }),
          "between wide",
        ),
      )
      .join("") +
    '</section><section class="panel"><small>Contract board</small>' +
    contracts
      .map(([name, desc, cat, n], j) => {
        let ready = [0, 3].includes(j) ? consume(s, cat, n) : s.jobs[j] >= n;
        return (
          "<h3>" +
          name +
          "</h3><p>" +
          desc +
          " × " +
          n +
          ([0, 3].includes(j) ? "" : " • " + s.jobs[j] + " done") +
          "</p>" +
          (s.completed.includes(j)
            ? "<small>Paid</small>"
            : btn(
                "Claim " + (700 + j * 200) + " CR",
                () =>
                  act(() => {
                    if (!ready) return notify("Objective incomplete");
                    if ([0, 3].includes(j)) consume(s, cat, n, true);
                    s.completed.push(j);
                    s.cash += 700 + j * 200;
                  }),
                ready ? "active" : "",
              ))
        );
      })
      .join("") +
    "</section></div>"
  );
}
export function settings() {
  return (
    '<h1>Field manual</h1><div class="cols"><section class="panel"><small>Controls</small>' +
    [
      "WASD / Move • Shift / Sprint",
      "Q / Toggle manual aim • Mouse / Fire",
      "1 2 3 / Weapons • R / Reload",
      "Space / Tactical • F / Dressing if unlocked",
      "E / Search or activate beacon • Tab / Inventory",
      "Hold X / Delay extraction inside exit",
      "Esc / Pause or back",
    ]
      .map((t) => "<p>" + t + "</p>")
      .join("") +
    '<p>Collect experience to adapt. Exposure above 85 damages health. Carry up to 150% capacity at a speed penalty. Death costs condition and all field loot.</p></section><section class="panel">' +
    sliders(s) +
    "</section></div>"
  );
}
export function sliders(s) {
  return (
    ["volume", "music"]
      .map(
        (k) =>
          "<label>" +
          k +
          ' <input type="range" id="' +
          k +
          '" min="0" max="1" step=".01" value="' +
          s[k] +
          '"></label>',
      )
      .join("") +
    '<label><input type="checkbox" id="reduced" ' +
    (s.reduced ? "checked" : "") +
    "> Reduce effects</label>"
  );
}
export function bindSettings(s, save) {
  for (let k of ["volume", "music", "reduced"])
    $("#" + k).oninput = (e) => {
      s[k] = k === "reduced" ? e.target.checked : +e.target.value;
      audio(s);
      save();
    };
}
