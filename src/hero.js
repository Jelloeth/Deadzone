import { canvas, ink, random, tau } from "./ink.js";

// A print-like panorama built from silhouettes at successive atmospheric depths.
const palettes = {
  factory: ["#474d4a", "#ba8762", "#ffce81", "#705845", "#2b3030", "#111819"],
  forest: ["#304948", "#7e927f", "#e1db9f", "#455c50", "#253e36", "#101e1c"],
  town: ["#514d52", "#af776b", "#ffd693", "#765456", "#302e34", "#16161c"],
  lab: ["#364656", "#7e9b9f", "#fcebbe", "#4d6471", "#29343e", "#141c23"],
  base: ["#584941", "#ac8151", "#ffda8e", "#796044", "#3d352d", "#1b1d1d"],
};
const plates = new Map();
export function heroCanvas(w, h, layout = "factory") {
  const key = [w, h, layout].join("/");
  if (plates.has(key)) {
    const copy = canvas(w, h);
    copy.drawImage(plates.get(key), 0, 0);
    return copy.canvas;
  }
  const c = canvas(w, h),
    { rect, line, circle, poly, ring, glow, grain } = ink(c);
  const rnd = random("plate" + layout),
    [sky, haze, sun, far, mid, near] = palettes[layout] || palettes.factory;
  const W = (360 * w) / h,
    X = W * 0.72;
  c.scale(h / 360, h / 360);
  const gradient = c.createLinearGradient(0, 0, 0, 350);
  [sky, haze, sun, haze, near].forEach((v, i) =>
    gradient.addColorStop([0, 0.36, 0.59, 0.72, 1][i], v),
  );
  rect(gradient, 0, 0, W, 360);
  glow(sun, X, 145, 256);
  circle("#fff3c7", X, 145, 56);
  for (let i = 0; i < 155; i++)
    rect(
      i % 3 ? sky + "17" : sun + "22",
      rnd() * W - 100,
      rnd() * 215,
      20 + rnd() * 235,
      rnd() * 4,
    );
  function pine(x, y, H, col) {
    line(col, Math.max(1, H * 0.04), x, y, x, y - H);
    for (let j = 0.09; j < 0.88; j += 0.065) {
      const Y = y - H + j * H,
        B = (0.06 + j * 0.15) * H;
      poly(
        col,
        x,
        Y - H * 0.12,
        x - B * rnd(),
        Y + H * 0.15,
        x,
        Y + H * 0.09,
        x + B * rnd(),
        Y + H * 0.14,
      );
    }
  }
  function mast(x, y, H, col, b = 0.08) {
    const B = b * H;
    line(col, 2, x - B, y, x, y - H, x + B, y);
    for (let j = 1; j <= 8; j++) {
      const Y = y - H + (j * H) / 8,
        a = (j * B) / 8;
      line(col, 1.25, x - a, Y, x + a, Y - H / 8, x - a, Y - H / 8, x + a, Y);
    }
    for (let j = 1; j < 4; j++) {
      const Y = y - H + (j * H) / 10,
        A = B * (0.95 + j * 0.23);
      poly(col, x - A, Y, x, Y - 6, x + A, Y, x, Y + 2);
      for (let d of [-A, A]) line(col, 2, x + d, Y, x + d, Y + 5);
    }
  }
  function cable(x, y, X, Y, sag, col, width = 1) {
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo((x + X) / 2, (y + Y) / 2 + sag * 2, X, Y);
    c.strokeStyle = col;
    c.lineWidth = width;
    c.stroke();
  }
  function block(x, y, b, H, col) {
    rect(col, x, y - H, b, H);
    rect(col, x + b * 0.15, y - H - 4, b * 0.67, 5);
    rect(col, x + b * 0.74, y - H - 8, 2, 8);
    rect("#05070830", x + b * 0.58, y - H, b * 0.42, H);
    for (let i = 4; i < b - 5; i += 7)
      for (let j = 5; j < H - 4; j += 10)
        if (rnd() > 0.31)
          rect(
            rnd() < 0.043 ? sun + "b0" : "#090c122b",
            x + i,
            y - H + j,
            4,
            5,
          );
  }
  for (let layer = 0; layer < 3; layer++) {
    const col = [far, far, mid][layer],
      y = 218 + layer * 22;
    c.globalAlpha = 0.36 + 0.17 * layer;
    for (let x = -30; x < W; x += 7) {
      const H = 20 + Math.sin(x / 93 + layer) * 13 + rnd() * 12;
      rect(col, x, y - H, 8, H + 50);
      if (layout === "forest" || rnd() < 0.27) pine(x, y, H + rnd() * 45, col);
      else if (rnd() < 0.27)
        block(x, y, 14 + rnd() * 50, H * (layout === "town" ? 3 : 1.4), col);
    }
  }
  c.globalAlpha = 1;
  // Skyline landmarks.
  function stack(x, H, b) {
    const y = 262 - H;
    for (let i = 0; i < 95; i++) {
      const t = i / 95;
      c.globalAlpha = 0.18 * (1 - t);
      circle(
        sky,
        x - t * 305 + rnd() * 18 - 9,
        y - 9 - t * 80 - rnd() * 16,
        9 + t * 50,
      );
    }
    c.globalAlpha = 1;
    poly(mid, x - b, y, x + b, y, x + 1.6 * b, 262, x - 1.6 * b, 262);
    for (let j = 0; j < 5; j++)
      rect(haze + "75", x - b, y + 9 + j * 21, b * 2, 10);
    rect("#07131c66", x - b * 0.2, y, b, 200);
    rect(mid, x - b - 2, y, b * 2 + 4, 3);
    line(mid, 1.3, x + b + 3, y, x + b * 1.6 + 3, 250);
    for (let j = 0; j < 5; j++)
      rect(mid, x - b - j - 5, y + 5 + j * 28, 2 * b + 10 + j * 2, 2);
    circle("#ff5534", x + b, y - 2, 1.8);
  }
  if (layout === "factory") {
    stack(X + 48, 197, 8);
    stack(X + 91, 228, 10);
    stack(X + 127, 175, 7);
    for (const [x, y, b] of [
      [X - 139, 143, 59],
      [X - 68, 104, 75],
    ]) {
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(x + 14, 185, x - b * 0.45, 252);
      c.lineTo(x + b * 1.45, 252);
      c.quadraticCurveTo(x + b - 14, 185, x + b, y);
      c.fillStyle = mid;
      c.fill();
      rect(mid, x - 2, y, b + 4, 4);
      rect(haze + "6a", x, y + 5, b, 5);
      for (let i = 0; i < 9; i++)
        line(near + "56", 1, x + (i * b) / 9, y + 11, x + (i * b) / 9, 207);
    }
    block(X - 7, 263, 104, 64, mid);
    block(X + 58, 264, 100, 80, near);
    line(near, 6, X - 170, 231, X - 50, 231, X + 45, 181);
    mast(X + 196, 260, 158, mid);
  } else if (layout === "lab") {
    for (const [x, y, r] of [
      [X + 114, 219, 46],
      [X + 26, 204, 79],
    ]) {
      circle(mid, x, y, r);
      rect(mid, x - r, y, r * 2, 60);
      c.save();
      c.beginPath();
      c.arc(x, y, r, 0, tau);
      c.clip();
      for (let i = -8; i <= 8; i++) {
        line(far, 1, x - r, y + i * 14, x + r, y + i * 14);
        for (let d of [-1, 1])
          line(far, 1, x + i * 16, y, x + i * 16 + d * r * 0.6, y - r);
      }
      c.restore();
      rect(near, x - r - 4, y - 6, r * 2 + 8, 10);
    }
    mast(X - 48, 253, 208, mid, 0.042);
    mast(X + 139, 253, 178, mid, 0.035);
    block(X - 126, 263, 146, 52, near);
  } else if (layout === "town") {
    for (const [x, b, H] of [
      [-149, 68, 134],
      [-74, 41, 108],
      [-3, 85, 77],
      [43, 72, 177],
      [128, 60, 135],
    ])
      block(X + x, 264, b, H, mid);
    for (let i = 0; i < 2; i++) {
      const x = X + 83 + i * 12;
      line(mid, 2, x, 89, x, 55 + i * 8);
      line(mid, 2, x - 9, 66 + i * 8, x + 10, 66 + i * 8);
    }
    block(X - 180, 269, 130, 79, near);
  } else {
    mast(X + 28, 273, 239, mid, 0.062);
    for (let d of [-1, 1]) line(mid, 1, X + 28, 60, X + 28 + d * 110, 260);
    for (let y = 34; y < 180; y += 44) circle("#ff6d42", X + 28, y, 2);
    if (layout === "forest")
      for (let i = 0; i < 45; i++)
        pine(X - 176 + rnd() * 370, 290, 30 + rnd() * 103, mid);
    else {
      block(X + 74, 258, 135, 49, mid);
      for (let x of [X - 85, X + 88]) {
        line(near, 6, x - 22, 255, x - 14, 148, x + 14, 148, x + 22, 255);
        line(near, 3, x - 18, 232, x + 14, 166);
        line(near, 3, x + 18, 232, x - 14, 166);
        rect(near, x - 29, 162, 58, 7);
        rect(near, x - 21, 142, 42, 20);
        rect(haze, x - 20, 144, 40, 7);
        rect(near, x - 26, 138, 52, 5);
        line(near, 2, x + 16, 149, x + 16, 108);
      }
    }
  }
  for (let i = 0; i < 12; i++) {
    let x = X - 190 + rnd() * 148,
      y = 48 + rnd() * 58,
      a = 2 + rnd() * 4;
    line(mid, 1.5, x - a, y - 2, x, y, x + a, y - 3);
  }
  // Power lines, low drifting mist, broken perimeter fence.
  rect(mid, 0, 255, W, 108);
  for (let i = 0; i < 50; i++)
    glow(haze + "21", rnd() * W, 253, 60 + rnd() * 80);
  const A = W * 0.42;
  mast(A, 311, 299, near);
  for (let i = 0; i < 3; i++) {
    cable(-10, -35 + i * 20, A - 29 - i * 6, 47 + i * 30, 96, near, 2);
    cable(A + 29 + i * 6, 47 + i * 30, A + 294, 187 + i * 14, 33, mid);
  }
  for (let x = 0; x < W; x += 4) {
    const y = 284 + rnd() * 10 - 32 * Math.cos(x / 160);
    rect(near, x, y, 5, 360 - y);
    if (rnd() < 0.065)
      pine(x, y + 11, 20 + rnd() * (layout === "forest" ? 157 : 54), near);
    line(near, 2, x, y + 8, x + 5, y - rnd() * 20);
  }
  for (let x = W + 24; x > W * 0.51; x -= 83) {
    const y = 134 + (W - x) * 0.45;
    line(near, 7, x, y - 22, x - 14, y + 145);
    line(near, 5, x, y - 18, x - 12, y - 42);
    for (let j = 0; j < 5; j++)
      line(near, 1.7, x - 88, y + j * 13 + 23, x + 1, y + j * 13 - 16);
    for (let j = 0; j < 7; j++)
      ring(near, 1.45, x - j * 12, y - 19 + j * 5.5, 14);
  }
  const shade = c.createLinearGradient(0, 0, W, 0);
  shade.addColorStop(0, "#101719ed");
  shade.addColorStop(0.4, "#10171973");
  shade.addColorStop(0.7, "#10171900");
  rect(shade, 0, 0, W, 360);
  c.setTransform(1, 0, 0, 1, 0, 0);
  grain(rnd, w, h, 0.1);
  if (plates.size >= 6) plates.delete(plates.keys().next().value);
  plates.set(key, c.canvas);
  return c.canvas;
}
