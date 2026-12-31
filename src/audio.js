let ctx,
  noise,
  mix,
  music,
  tick = 0,
  last = {};
const pitch = {
  pistol: 144,
  smg: 175,
  shotgun: 79,
  rifle: 117,
  battle: 95,
  dmr: 100,
  sniper: 62,
  lmg: 82,
  improvised: 190,
  melee: 265,
  launcher: 49,
  experimental: 428,
  boom: 53,
  hurt: 87,
  hit: 260,
  reload: 715,
  rare: 890,
  exit: 505,
  level: 640,
  ui: 440,
};
export function audio(s) {
  if (!ctx) {
    ctx = new AudioContext();
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    let a = noise.getChannelData(0);
    for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
    mix = ctx.createGain();
    music = ctx.createGain();
    mix.connect(ctx.destination);
    music.connect(ctx.destination);
    let wind = ctx.createBufferSource(),
      f = ctx.createBiquadFilter();
    wind.buffer = noise;
    wind.loop = true;
    f.frequency.value = 190;
    wind.connect(f).connect(mix);
    wind.start();
    setInterval(() => {
      if (document.hidden) return;
      let root = [55, 55, 49, 41.2, 55, 65.4, 49, 46.25][
        Math.floor(tick / 4) % 8
      ];
      tone(root, 1.7, 0.19, music);
      if (tick % 4 === 1) tone(root * 3.005, 2.3, 0.07, music);
      tick++;
    }, 820);
  }
  ctx.resume();
  mix.gain.value = s.volume;
  music.gain.value = s.music;
}
function tone(freq, time, vol, out, grain = false) {
  let t = ctx.currentTime,
    g = ctx.createGain(),
    o = grain ? ctx.createBufferSource() : ctx.createOscillator();
  if (grain) {
    o.buffer = noise;
    let f = ctx.createBiquadFilter();
    f.frequency.value = freq * 11;
    o.connect(f).connect(g);
  } else {
    o.frequency.value = freq;
    o.frequency.exponentialRampToValueAtTime(
      out === music ? freq * 0.998 : freq * 0.48,
      t + time,
    );
    o.connect(g);
  }
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + time);
  g.connect(out);
  o.start();
  o.stop(t + time);
}
export function sound(k) {
  if (!ctx || ctx.currentTime - (last[k] ?? -1) < 0.055) return;
  last[k] = ctx.currentTime;
  let f = pitch[k] || 200,
    t =
      k === "hit" || k === "ui"
        ? 0.055
        : k === "boom"
          ? 0.68
          : f < 100
            ? 0.36
            : 0.18;
  tone(f, t, 0.26, mix);
  if (["rare", "level", "exit", "ui"].includes(k))
    tone(f * 1.5, t * 2, 0.16, mix);
  else tone(f, t * 0.85, 0.55, mix, true);
}
