# Scope and next steps

The current game supports solo offline raids, five maps, field adaptations, loot extraction, five traders, eight one-time facilities, contracts and a JSON workshop. Procedural assets live beside the runtime.

## Known limits

- Automated routes exercise balance without human playtesting. Run duration varies materially by build and player decisions. Large crowds have been tested in simulation. Render speed still depends on the browser and GPU.
- Maps use modular outdoor lanes. Structures provide solid cover. Tunnel discoveries are extraction points. Dedicated interiors, explorable underground areas and more authored landmarks are future work.
- Trader reputation affects prices and stock counts. Each merchant has a category barter, and contracts share one board. Expand with rotating contracts and faction consequences.
- Loot categories share procedural icon families. Equipment generation uses a universal trait pool and cosmetic manufacturers. Expand with individual item illustrations and manufacturer-specific traits.
- The workshop is a JSON record editor. New behaviors, layout generators, encounter types, facilities and contracts require source edits. Add visual effect forms, save migrations and project export for these systems.
- Storage is per browser and origin. Closing the game during a raid returns to the last committed profile. Add resumable saves and profile backup/import before changing storage schemas.
