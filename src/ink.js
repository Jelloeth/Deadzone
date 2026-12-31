// Coordinates are logical pixels. No raster dependencies or downloaded fonts.
export const tau = Math.PI * 2,
  amber = "#ffbf57",
  green = "#8ef7c1",
  bone = "#f2edda",
  dark = "#101415",
  red = "#ff644e";
export function random(seed) {
  let s = 1;
  for (const c of String(seed)) s = (Math.imul(s, 31) + c.charCodeAt(0)) | 0;
  return () =>
    ((s = (Math.imul(1664525, s) + 1013904223) | 0) >>> 0) / 4294967296;
}
export function canvas(w, h = w) {
  const el = document.createElement("canvas");
  el.width = Math.ceil(w);
  el.height = Math.ceil(h);
  return el.getContext("2d");
}
export function ink(c) {
  const path = (points) => {
    c.beginPath();
    for (let i = 0; i < points.length; i += 2)
      c.lineTo(points[i], points[i + 1]);
  };
  return {
    rect(col, ...args) {
      c.fillStyle = col;
      c.fillRect(...args);
    },
    poly(col, ...points) {
      path(points);
      c.fillStyle = col;
      c.fill();
    },
    line(col, w, ...points) {
      path(points);
      c.strokeStyle = col;
      c.lineWidth = w;
      c.stroke();
    },
    circle(col, x, y, r) {
      c.beginPath();
      c.arc(x, y, r, 0, tau);
      c.fillStyle = col;
      c.fill();
    },
    ring(col, w, x, y, r, start = 0, end = tau) {
      c.beginPath();
      c.arc(x, y, r, start, end);
      c.strokeStyle = col;
      c.lineWidth = w;
      c.stroke();
    },
    label(col, size, str, x, y, align = "center") {
      c.fillStyle = col;
      c.font = "bold " + size + "px Consolas, monospace";
      c.textAlign = align;
      c.fillText(str, x, y);
    },
    glow(col, x, y, r) {
      const g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, col);
      g.addColorStop(1, "transparent");
      c.fillStyle = g;
      c.fillRect(x - r, y - r, r * 2, r * 2);
    },
    grain(rng, w, h, density = 0.07) {
      for (let i = 0; i < w * h * density; i++) {
        c.fillStyle = rng() < 0.52 ? "#03020232" : "#ffedce1c";
        c.fillRect(rng() * w, rng() * h, 1 + rng() * 2, 1 + rng());
      }
    },
  };
}
