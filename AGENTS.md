# Dead Sector development

Keep this project offline and desktop-first. Use modern JavaScript modules, Canvas 2D and Web Audio. Keep editable sources under src and generated bundles downstream. Never patch dist or the standalone HTML by hand.

Start with the closest definition in src/content. Read docs/CATALOG.md for units, legal fields and reference rules. Preserve shipped IDs, save keys, facility indices, slot names and existing job order. If a definition must move or disappear, provide migration for saved stock, equipment, traits and workshop data. Do not roll random modifiers during item inspection.

Validate definitions before registration. New effect primitives need validation, simulation, player-facing text, a test and an authoring example. Keep the workshop on the same runtime catalog. Temporary test records belong only in isolated test catalogs.

Run npm test and npm run build after runtime changes. Exercise affected screens in the rebuilt offline file with node tests/browser.js. Inspect captures for visual changes. For combat or pacing edits run the route and endurance scripts. Report simulation and browser performance separately. Avoid editing generated artifacts, personal saves or dependency internals.
