export const rules = {
  margin: 0.9,
  stock: 8,
  repair: 0.38,
  wear: 24,
  firstExit: 180,
  lateExit: 900,
  bossEvery: 300,
  wave: 2.85,
  budgetStep: 285,
  acceleration: 1800,
  healthStep: 1900,
  magnet: 192,
  medChance: 0.42,
  maxEnemies: 340,
  xp: 15,
  xpStep: 8,
  elite: 0.018,
};
export const tiers = [
  "Common",
  "Uncommon",
  "Rare",
  "Exceptional",
  "Prototype",
  "Anomalous",
];
export const facilities = [
  ["Stash", "materials", "+24 storage spaces"],
  ["Workbench", "mechanical", "Half repair costs"],
  ["Medical station", "medical", "Field dressing every 90s • F"],
  ["Gunsmith", "military", "Second modification mount"],
  ["Intelligence desk", "documents", "Reveal hidden caches • +200 scan"],
  ["Decon unit", "industrial", "Scrub 1 exposure every 5s"],
  ["Generator", "electronics", "Unlock night raids • +1 loot tier"],
  ["Research station", "science", "Unlock artifact slot"],
];
export const affixes = [
  { id: "lined", name: "Reinforced", mods: { armor: 2, speed: -0.02 } },
  { id: "custom", name: "Custom", mods: { reload: 0.12 } },
  { id: "light", name: "Ultralight", mods: { speed: 0.05 } },
  { id: "field", name: "Field-tested", mods: { stamina: 0.12 } },
  { id: "flux", name: "Unstable", mods: { shock: 0.2, resist: -0.08 }, min: 4 },
  { id: "seal", name: "Sealed", mods: { resist: 0.1 } },
  { id: "bio", name: "Symbiotic", mods: { regen: 0.6 }, min: 3 },
];
export const events = [
  "Supply drop",
  "Wandering patrol",
  "Faction clash",
  "Mutant migration",
  "Abandoned convoy",
  "Hot cache",
  "Distress signal",
  "Anomaly storm",
  "Tunnel access",
];
export const contracts = [
  ["Procurement", "Extract and deliver medical supplies", "medical", 2],
  ["Culling order", "Neutralize mutants", "mutant", 40],
  ["Recon", "Search research stations", "research", 3],
  ["Cold chain", "Extract and deliver specimens", "specimens", 1],
  [
    "Black budget",
    "Survive 5 min on uninsured-loss mode and extract",
    "risk",
    1,
  ],
];
