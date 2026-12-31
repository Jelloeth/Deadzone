# Runtime boundaries

- src/main.js owns browser events, raid state transitions, animation timing, the HUD and the storage boundary. Simulation advances in steps of at most 1/45 second. Modal screens freeze it. Resume clears held input.
- src/base.js handles hideout actions. src/ui.js renders shared controls, tooltips and inventory rows. src/editor.js reads and applies the same definitions used by the game.
- src/content/index.js assembles the nine catalogs. src/content/validate.js validates the complete graph. src/rules.js owns global tuning, facility, contract, event and affix definitions.
- src/economy.js registers the catalog, indexes definitions, rolls instances, computes stats, resolves trade, stacking and end-of-raid settlement. A saved instance holds ID, origin, count, condition, tier, trait IDs, nested attachments and optional protection or insurance.
- src/world.js seeds a 4200 px square world. Cells of 420 px keep open crossing lanes. Static walls and dynamic actors use 120 px spatial buckets. A shared 40 px path field guides pursuers around cover. Layout generation is repeatable. Combat randomness is separate.
- src/raid.js drives the director, movement, exposure, looting and win conditions. src/combat.js handles AI, weapon cycles, modifier triggers, status timers, pooled projectile movement and damage. Additive modifiers are combined from equipped kit, active weapon and ranked adaptations. See CATALOG.md for the effect registry.
- src/render.js composes scene layers from terrain.js, actors.js and ink.js. hero.js and icons.js produce the hideout panoramas and inventory art. Canvas textures are cached locally. src/audio.js creates original filtered noise, oscillator effects and a repeating ambient score in the browser. No external asset requests.
- The browser stores the profile as deadsector.save.1 and applied workshop JSON as deadsector.author.1. Progress commits at hideout actions and sortie settlement. Active raids are volatile. The range starts with a fresh kit. Its results are discarded.

The Vite entry is index.html. bundle.js inlines the generated CSS and module into Dead Sector.html. Keep the build single-entry and check both the static site and file path after changing asset handling.
