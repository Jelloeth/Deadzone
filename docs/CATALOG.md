# Dead Sector catalog reference

The bundled source lives in [src/content](../src/content). Edit the tuple files to change the shipped defaults. The workshop edits the expanded object form and includes the [affix pool](../src/rules.js) in its JSON file. A local catalog takes precedence until you restore bundled content in the workshop. Keep a copy of exported JSON before switching catalogs.

## Changing content

1. Pick an existing definition with the right behavior and duplicate it. Keep the original ID intact. Choose a unique ID beginning with a lowercase letter, followed by ASCII letters or numbers. Use plain text names without angle brackets.
2. Edit its parameters and inspect its preview. Registration and appearance in play are separate decisions. A gun enters random gear draws on registration, but a merchant needs its ID in `stock`. A boss needs a map's `boss` reference. Normal enemies need a map's `enemies` reference for regular waves. Random patrols can draw from the whole faction.
3. Validate and keep each change before selecting another record. Sandbox a relevant kit or map. Export JSON for repeatable imports. Apply saves a local override.
4. For permanent changes transpose each edited object to the tuple order shown at the top of its source. Preserve reference order, especially table weights. Test against an existing stash before release. Saves use IDs for definitions, installed parts and rolled traits. Removing an ID, changing its family or reassigning its meaning requires a save migration.

### Worked example

Duplicate the P9 in the workshop. Substitute this record for the duplicate. Then append `"rampPistol"` to Vera's stock and validate again.

```json
{
  "id": "rampPistol", "name": "Ramp Test", "group": "pistol",
  "damage": 17, "rate": 3.2, "mag": 11, "reload": 1.3,
  "spread": 0.05, "range": 480, "pierce": 1, "pellets": 1,
  "ap": 1, "kick": 44, "blast": 0, "status": "", "auto": false,
  "weight": 0.94, "value": 630, "rarity": 1, "mods": {"ramp": 0.5}
}
```

In the sandbox, add this weapon and line up two targets. The second target takes a shot with 50% higher base damage before its own armor and hit modifiers. For the bundled version, the equivalent row in [weapons.js](../src/content/weapons.js) is

```js
['rampPistol','Ramp Test','pistol',17,3.2,11,1.3,.05,480,1,1,1,44,0,'',false,.94,630,1,{ramp:.5}]
```

## Record families

All records require `id` and `name`. Item records require `weight` in kg per unit, integer `value` in credits, and integer `rarity` from 0 (common) to 5 (anomalous). Use numeric values, without units or percent signs. The simulation uses ten pixels per metre and seconds unless specified. [validate.js](../src/content/validate.js) lists the exact enums, limits and required references.

| Source and family | Required fields beyond shared values | Optional fields and notes |
| --- | --- | --- |
| weapons.js / weapons | group, damage per pellet, rate in shots/s, mag, reload, spread in radians, range in px, pierce as extra targets, pellets, ap, kick in px/s, blast radius in px, status, auto | mods defaults to empty. Zero blast means ordinary projectile. Use zero reload only for melee. |
| [equipment.js](../src/content/equipment.js) / equipment | slot, mods | Utility requires active, one of grenade, pulse, heal, mine, dash. Omit active on other slots. |
| equipment.js / attachments | slot, groups, mods | groups lists compatible weapon families. Each slot accepts one part. |
| [loot.js](../src/content/loot.js) / loot | category, description, tags, icon, stack | icon is a procedural category key. category drives table eligibility, vendor demand and deliveries. The bundled transformation derives tags and icon from the category and rarity. |
| [zones.js](../src/content/zones.js) / tables | categories, gear | gear is a probability from 0 to 1. Otherwise roll a loot item using its category's relative weight and a rarity adjustment. Optional weights correspond by index to categories, default 1 per item. |
| zones.js / merchants | categories, stock, buy, sell | First category is the barter request. buy is the vendor's price multiplier for goods the player sells. sell is the asking multiplier. See [economy.js](../src/economy.js) for demand, margins, reputation and stock rotation. |
| zones.js / maps | description, layout, color, difficulty, tables, enemies, boss, hazards | Use six-digit hex color with #. Repeated table IDs raise selection probability. At least one enemy must appear at minute zero. |
| [enemies.js](../src/content/enemies.js) / enemies | faction, behavior, hp, speed in px/s, damage, armor, range in px, delay, radius in px, color, status | min defaults to 0 minutes. resist grants immunity to one status. boss selects a special attack. Set range below 80 for melee, including gas-spreading enemies. |
| [upgrades.js](../src/content/upgrades.js) / upgrades | description, branch, max ranks, rarity, mods | requires and excludes default to empty arrays of upgrade IDs. Every prerequisite needs at least one rank. Exclusions work both ways. Use accurate per-rank descriptions. |
| rules.js / affixes | mods | min sets the lowest eligible rarity, default 0. Leave at least three unrestricted traits for high-tier rolls. |

## Effect vocabulary

Modifiers add across equipment, active weapon, attachments, rolled affixes and per-rank upgrades. Omitted modifiers contribute zero. Item condition can reduce the magnitude. Avoid combining negative values that would erase a speed, capacity or cooldown denominator.

| Modifier keys | Units and activation |
| --- | --- |
| damage, rate, reload, range, accuracy, mag, blast, knock | Fractional change to damage, fire rate, reload speed, reach, accuracy, magazine size, projectile blast radius or knockback. Positive accuracy reduces spread. |
| close, far, low, still, toxic, elite | Fractional bonus under 155 px, past 300 px, below 40% HP, stationary, above 40 exposure, or against elites and bosses. |
| crit, critDamage, dodge, leech, execute | Fraction added to critical chance, critical multiplier or dodge chance, fraction of killing damage healed, or remaining HP threshold for executing non-bosses. |
| speed, sprint, stamina, resist, heal, cooldown, extract, xp | Fractional movement, sprint, stamina, resistance, healing, utility recharge speed, extraction speed and experience changes. |
| luck | Extra loot roll quality, added to the map, time and deployment bonuses. |
| armor, ap, hp, regen, capacity, slots, detect | Flat protection, armor penetration, health, HP/s, kg, stack spaces and pickup or detection distance in px. |
| pierce, pellets, ricochet, chain, burst, ramp | Extra targets, projectiles, redirects, shock jumps, additional rounds consumed per trigger and fractional growth after a hit. |
| burn, poison, bleed, shock | Projectile status chances. A weapon or enemy status uses the string key directly or an empty string for none. |
| wave, quickdraw, trail, trap, frag | Damage on reload, free sidearm shots on empty reload, toxic sprint damage per pulse, scrap mine damage and fragments on explosive kills. |
| shield, haste, thorns, aura, drone | Overheal protection cap, critical haste in seconds, contact retaliation damage, area damage/s and support shots/s. |
| scavenge, bounty, revive | HP per searched cache, extra XP per elite, extra lives per raid. |

Choose combinations compatible with the carrier. A melee weapon has no reload event. Explosive kills only emit fragments from weapon blasts. Additional behaviors, layouts or icon families need an implementation in the relevant combat, raid, world or rendering module plus a corresponding validator entry. For example, a new loot category needs a procedural icon, category registration and a table that can roll it.

## Quick validation

Run from the project root with Node.

```sh
node --input-type=module -e "import {db,validate} from './src/content/index.js'; const errors=validate(db); console.log(errors); process.exitCode=Number(errors.length>0)"
```

Validation checks registration, shapes, ID collisions, procedural asset keys, references, upgrade cycles and contradictory dependencies. Test the actual encounter or trade afterward to verify frequency, balance and readability.
