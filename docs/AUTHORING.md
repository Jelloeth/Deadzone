# Workshop guide

Open the game and append `#editor` in the address bar. In development the address typically looks like `http://localhost:5173/#editor`. Select a family and record. Edit the expanded JSON. **New** starts with a template. **Duplicate** copies the selected record. Change both ID and name. **Validate & keep** updates the current draft and preview. Do this before switching records.

## A working addition

1. Duplicate the P9 in weapons, give it the ID `harborNine` and name Harbor Nine. Set damage to 23, mag to 11, and mods to `{"reload":0.12,"accuracy":-0.08}`. Keep the other fields. Validate.
2. Select broker under merchants. Append `"harborNine"` to stock. Keep the edit. Stock is sampled, so it may take more than one restock to appear.
3. Open Sandbox. Under weapons select Harbor Nine and add it. Fire, check the magazine counter and reload. Escape opens range controls. Add enemies, apply upgrades, generate cargo or advance the clock and experience.
4. Exit the range. Export JSON and keep a copy. Use the file picker to load an exported catalog. Apply persists it in this browser. Return to the game to use it. Restore bundled catalog clears the override.

To ship custom content in source, translate records back into the tuples in src/content or use an exported catalog as a module input. For the latter, save the JSON as src/content/custom.json, import it with a JSON import attribute, export the nine catalog arrays through src/content/index.js and supply the exported affixes to src/rules.js. Keep the validator export. Rebuild and test with no local override.

## Compatibility

A saved profile references stable item and trait IDs. Duplicate and extend instead of renaming IDs in a live profile. If the game detects missing items, reapply the corresponding catalog before continuing. Export covers definitions only. For exact fields, stat units, registration rules and validation see [CATALOG.md](CATALOG.md).
