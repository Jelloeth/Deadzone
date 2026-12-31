import { canvas, ink, random, bone, amber, green, dark } from "./ink.js";

// Illustrations fit a 64 unit viewBox with no baked-in rarity or UI chrome.
export function iconCanvas(item = {}, size = 64) {
  const c = canvas(size),
    rnd = random(item.id);
  const { rect, poly, line, circle, ring, grain, label } = ink(c);
  const steel = "#82918e",
    edge = "#c5cdc0",
    shade = "#343d3b",
    olive = "#787c53",
    tan = "#ad8c5c",
    rust = "#af573b";
  const k = item.icon || item.category || item.active || item.slot || "module";
  const main = [steel, olive, tan, "#928572", "#70918c"][Math.floor(rnd() * 5)];
  c.scale(size / 64, size / 64);
  c.lineJoin = "round";
  function panel(x, y, w, h, color = main) {
    rect(dark, x - 1.5, y - 1.5, w + 3, h + 3);
    rect(color, x, y, w, h);
    rect("#fffbe760", x, y, w, 1.75);
    rect("#1b15174a", x, y + h - 3, w, 3);
    rect("#0b121333", x + w - 4, y, 4, h);
  }
  function bolt(x, y, r = 1.65) {
    circle(dark, x, y, r);
    circle(edge, x, y - 0.5, r * 0.64);
  }
  function cross(x, y, col = bone, a = 6) {
    rect(col, x - a, y - a * 0.33, 2 * a, a * 0.66);
    rect(col, x - a * 0.33, y - a, a * 0.66, a * 2);
  }
  function ridges(x, y, w, n) {
    for (let i = 0; i < n; i++) rect("#151a1bb0", x, y + i * 4, w, 2);
  }
  function tilt(angle = -0.55) {
    c.translate(32, 32);
    c.rotate(angle);
    c.translate(-32, -32);
  }
  if (item.group) {
    const g = item.group;
    tilt(-0.62);
    if (g === "melee") {
      if (/axe|hammer/i.test(item.name)) {
        panel(1, 29, 58, 6, tan);
        panel(44, 16, 12, 26, steel);
        poly(edge, 43, 38, 57, 38, 61, 50, 39, 50);
      } else {
        panel(2, 28, 23, 9, olive);
        panel(24, 23, 4, 18, shade);
        poly(edge, 28, 27, 66, 27, 52, 37, 28, 37);
        poly(steel, 28, 27, 64, 27, 50, 33, 28, 33);
        bolt(7, 32);
        bolt(18, 32);
      }
    } else if (g === "pistol") {
      poly(shade, 12, 18, 30, 24, 24, 49, 7, 49);
      poly(main, 14, 25, 25, 25, 21, 46, 11, 46);
      bolt(18, 33);
      bolt(16, 42);
      ring(edge, 2, 29, 29, 7);
      rect(steel, 29, 26, 2, 6);
      panel(9, 15, 46, 12, steel);
      panel(10, 24, 31, 5, shade);
      for (let i = 0; i < 4; i++)
        line(shade, 2, 13 + i * 3, 23, 15 + i * 3, 16);
      if (item.mag <= 7) {
        panel(19, 17, 14, 12, main);
        ridges(21, 20, 10, 2);
      }
      rect(shade, 49, 12, 4, 3);
    } else {
      const long = ["sniper", "dmr", "battle"].includes(g);
      const pump = ["shotgun", "improvised"].includes(g);
      const heavy = ["launcher", "experimental", "lmg"].includes(g);
      const compact = g === "smg";
      const wood = pump || long ? tan : main;
      poly(dark, -1, 24, 20, 22, 25, 30, -2, 42);
      poly(wood, 0, 25, 21, 24, 21, 29, 0, 39);
      rect(edge, 0, 25, 16, 1.7);
      rect(shade, -2, 24, 3, 17);
      poly(shade, 19, 28, 26, 28, 23, 43, 15, 43);
      line(steel, 2, 20, 32, 17, 41);
      ring(steel, 1.8, 27, 32, 5);
      rect(edge, 26, 32, 1, 3);
      if (!pump) {
        if (g === "lmg") {
          panel(31, 30, 14, 14, olive);
          ridges(32, 34, 11, 2);
        } else {
          const len = long ? 37 : 45;
          poly(dark, 29, 29, 39, 28, 43, len - 1, 34, len + 2);
          poly(steel, 30, 30, 38, 30, 41, len - 2, 35, len);
          line(shade, 1.5, 34, 32, 37, len - 1);
        }
      }
      rect(shade, 39, 24, compact ? 18 : 28, 5);
      rect(edge, 40, 24, compact ? 17 : 27, 1.6);
      panel(17, 21, 21, 10, steel);
      rect(shade, 20, 24, 13, 3);
      rect(edge, 22, 24, 5, 2);
      if (pump) rect(steel, 35, 29, 23, 3);
      panel(
        39,
        pump ? 25 : 22,
        compact ? 8 : long ? 9 : 15,
        pump ? 9 : 8,
        wood,
      );
      for (let i = 40; i < (compact || long ? 46 : 53); i += 3)
        rect(shade, i, 24, 1.4, 5);
      if (long || g === "experimental") {
        rect(steel, 25, 16, 9, 5);
        panel(19, 13, 17, 4, shade);
        panel(34, 11, 6, 8, steel);
      } else rect(shade, 23, 18, 6, 3);
      if (heavy) {
        panel(37, 17, 24, 17, olive);
        for (let i = 39; i < 60; i += 5)
          rect(g === "experimental" ? green : shade, i, 19, 2.5, 13);
      }
      panel(compact ? 50 : 61, heavy ? 19 : 23, 5, heavy ? 13 : 7, shade);
      bolt(35, 27);
    }
  } else
    switch (k) {
      case "head":
        circle(dark, 31, 29, 21);
        circle(main, 31, 29, 19);
        ring(edge, 2, 31, 29, 17, 3.45, 4.92);
        panel(12, 24, 39, 8, shade);
        panel(35, 28, 20, 6, main);
        poly(shade, 24, 34, 46, 34, 44, 51, 29, 53);
        panel(36, 36, 10, 5, "#97c8bc");
        panel(13, 31, 13, 15, main);
        bolt(19, 37, 3);
        break;
      case "body":
      case "rig":
      case "pack":
        panel(21, 6, 22, 13, shade);
        panel(12, 7, 11, 22, olive);
        panel(41, 7, 11, 22, olive);
        panel(12, 16, 40, 38, main);
        if (k === "body") {
          panel(18, 19, 28, 27, shade);
          ridges(20, 29, 24, 4);
          rect(tan, 23, 22, 18, 4);
        } else if (k === "rig") {
          ridges(14, 20, 36, 3);
          for (let i = 0; i < 4; i++) {
            panel(9 + i * 12, 31, 10, 20, olive);
            bolt(14 + i * 12, 37);
          }
        } else {
          panel(4, 31, 11, 19, olive);
          panel(49, 31, 11, 19, olive);
          panel(14, 11, 36, 16, main);
          panel(18, 31, 28, 18, olive);
          for (let x of [18, 41]) {
            rect(shade, x, 14, 5, 39);
            panel(x - 1, 23, 7, 6, tan);
          }
        }
        break;
      case "boots":
        for (let i = 0; i < 2; i++) {
          c.translate(i * 13, i * 7);
          panel(7, 9, 20, 28, main);
          poly(main, 7, 28, 26, 24, 33, 35, 43, 38, 44, 46, 7, 46);
          panel(6, 42, 40, 6, shade);
          ridges(18, 14, 10, 5);
          line(tan, 3, 9, 12, 9, 34, 15, 40);
        }
        break;
      case "utility":
      case "grenade":
      case "military":
        tilt(0.38);
        panel(25, 10, 13, 12, shade);
        ring(edge, 2, 23, 10, 6);
        panel(15, 21, 31, 32, olive);
        ridges(16, 27, 29, 6);
        for (let x = 20; x < 46; x += 7) rect(shade, x, 22, 2, 30);
        line(edge, 4, 30, 11, 45, 12, 51, 38);
        rect(amber, 16, 22, 29, 4);
        break;
      case "pulse":
      case "dash":
        tilt(-0.3);
        panel(15, 13, 34, 38, shade);
        for (let x of [11, 39]) {
          panel(x + 3, 8, 8, 47, steel);
          panel(x, 14, 14, 33, olive);
          for (let y = 19; y < 43; y += 5)
            rect(k === "pulse" ? green : amber, x + 2, y, 10, 2);
        }
        poly(bone, 26, 35, 35, 18, 33, 29, 38, 29, 28, 45, 31, 35);
        break;
      case "mine":
        tilt(0.32);
        for (let x of [16, 42]) panel(x, 12, 6, 44, steel);
        panel(8, 14, 48, 29, olive);
        panel(13, 21, 38, 14, shade);
        label(bone, 9, "FRONT", 32, 32);
        bolt(12, 18);
        bolt(52, 18);
        line(rust, 2, 28, 14, 28, 8, 46, 8, 52, 13);
        break;
      case "stock":
        tilt(-0.4);
        panel(25, 20, 34, 9, steel);
        poly(shade, 8, 17, 39, 17, 35, 32, 12, 47);
        poly(main, 11, 19, 36, 19, 33, 30, 13, 42);
        panel(6, 15, 7, 34, shade);
        bolt(17, 24);
        bolt(29, 24);
        break;
      case "grip":
        tilt(0.3);
        panel(22, 16, 20, 40, shade);
        panel(15, 10, 34, 10, steel);
        panel(21, 22, 22, 29, main);
        ridges(23, 25, 18, 6);
        bolt(20, 15);
        bolt(44, 15);
        break;
      case "medical":
      case "heal":
        tilt(-0.2);
        panel(23, 12, 18, 11, shade);
        panel(8, 19, 48, 32, rust);
        rect("#743527", 10, 31, 44, 3);
        panel(20, 22, 24, 24, rust);
        cross(32, 34, bone, 9);
        break;
      case "artifact":
      case "artifacts":
        ring(steel, 2, 32, 31, 24);
        ring(green, 1, 32, 31, 20);
        poly("#406960", 11, 29, 38, 5, 54, 37, 28, 57);
        poly("#90dabc", 11, 29, 38, 5, 27, 36, 28, 57);
        poly("#d4ffda", 38, 5, 44, 29, 27, 36);
        poly("#5aa293", 27, 36, 54, 37, 28, 57);
        circle(bone, 36, 28, 3);
        break;
      case "electronics":
      case "module":
        tilt(0.32);
        panel(10, 14, 44, 36, "#436857");
        for (let i = 15; i < 47; i += 4) {
          rect(tan, i, 46, 2, 7);
          rect(edge, i, 19, 2, 10);
          line(tan, 1, i, 45, i, 40, 32, 30);
        }
        panel(19, 22, 18, 16, shade);
        bolt(14, 18);
        bolt(50, 18);
        for (let i = 0; i < 4; i++)
          rect(i ? steel : amber, 42, 23 + i * 5, 7, 3);
        break;
      case "documents":
        tilt(-0.3);
        panel(13, 11, 36, 43, tan);
        panel(19, 13, 34, 42, bone);
        rect(shade, 23, 18, 16, 3);
        ridges(23, 25, 25, 5);
        ring(rust, 2, 41, 44, 7);
        break;
      case "specimens":
      case "science":
        tilt(0.3);
        panel(18, 14, 28, 40, "#6a8d85");
        panel(16, 8, 32, 10, shade);
        rect(k === "science" ? green : rust, 20, 29, 24, 21);
        for (let i = 0; i < 7; i++)
          rect(bone, 36, 23 + i * 4, i % 2 ? 5 : 8, 1);
        rect("#fffffea0", 23, 20, 4, 29);
        break;
      case "household":
      case "food":
        tilt(-0.25);
        panel(16, 10, 32, 44, steel);
        panel(15, 15, 34, 33, main);
        panel(17, 20, 30, 22, rust);
        circle(bone, 32, 31, 8);
        label(shade, 11, "K", 32, 34);
        break;
      case "personal":
      case "valuables":
        tilt(0.44);
        panel(23, 5, 18, 54, k === "valuables" ? tan : shade);
        circle(edge, 32, 32, 18);
        circle(shade, 32, 32, 15);
        ring(tan, 2, 32, 32, 13);
        line(bone, 2, 26, 27, 32, 32, 37, 22);
        circle(amber, 32, 32, 2);
        break;
      case "ammo":
      case "magazine":
        tilt(-0.38);
        for (let x of [15, 27, 39]) {
          poly(rust, x, 29, x + 1, 17, x + 5, 8, x + 9, 17, x + 10, 29);
          panel(x, 23, 10, 29, tan);
          rect(bone, x + 2, 24, 2, 23);
        }
        if (k === "magazine") {
          panel(13, 18, 38, 36, shade);
          ridges(17, 23, 30, 7);
        }
        break;
      case "optic":
      case "muzzle":
        tilt(-0.55);
        if (k === "optic") {
          panel(24, 18, 12, 27, shade);
          panel(19, 43, 23, 5, steel);
        }
        panel(8, 24, 44, 15, steel);
        panel(6, 22, 9, 19, shade);
        panel(41, 20, 13, 23, main);
        rect(green, 53, 23, 3, 16);
        for (let x = 18; x < 41; x += 4) rect(shade, x, 25, 2, 13);
        break;
      case "mechanical":
      case "industrial":
        for (let i = 0; i < 12; i++) {
          tilt(Math.PI / 6);
          panel(28, 8, 8, 8, steel);
        }
        circle(main, 32, 32, 20);
        ring(edge, 2, 32, 32, 18);
        circle(shade, 32, 32, 13);
        ring(steel, 3, 32, 32, 9);
        break;
      default:
        tilt(-0.58);
        panel(9, 18, 46, 26, main);
        ridges(14, 22, 36, 5);
        panel(26, 15, 10, 32, tan);
        bolt(31, 21);
    }
  // Fine wear is clipped to the silhouette.
  c.globalCompositeOperation = "source-atop";
  grain(rnd, 64, 64, 0.12);
  return c.canvas;
}
