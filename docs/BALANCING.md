# Tuning and verification

Start with src/rules.js for population, cadence, health scaling, med chance, pickup radius, XP, exits, stock size, resale ceiling, repair and death wear. See src/content/zones.js for map pools, merchant multipliers and relative table weights. Times use seconds, distances use 10 pixels per meter, damage uses HP and currency uses integer credits.

## Curves

The director schedules waves every 2.85 / (1 + seconds / 1800) seconds. Its budget starts at two, rises by one per 285 seconds, then scales with map difficulty and high risk. There is a hard cap of 340. Enemy HP scales by map difficulty and elapsed time. Elite odds start at 1.8%. Bosses spawn every 300 seconds. Director code lives in src/raid.js.

Level thresholds start at 15 and increase by 8. Regular kills yield three XP. Prerequisite chains receive extra selection weight and rarity penalties ease over time. The death penalty is 24 condition points with a floor of five. New equipment does not roll extracted traits. Repair uses 38% of base value times missing condition fraction before workshop discounts. Sale prices are capped at 90% of current value. Purchase prices have a 101% floor. Merchant demand only applies to favored cargo categories.

## Reproduction

Run npm test for schema rejection, synthetic catalog registration through purchase, 50 generated layouts, a controlled loot-to-lift evacuation, insurance, trading, upgrade eligibility and a crowded simulation. The evacuation isolates movement and settlement by suppressing the director. Browser tests cover offline loading, buying, selling, looting, abandoning, repair, persistence and workshop workflows.

The route script steers toward a moving point near spawn on Industrial Belt. It uses active equipment and automatic upgrade choices. Each weapon starts with a fresh run. No human decisions, extraction, manual aiming, or use of found cargo are modeled. Set the VETERAN environment variable to 1 for the additional kit. The run ends at death or 905 seconds.

| Weapon ID | Vest only, seconds | Developed kit, seconds |
| --- | ---: | ---: |
| ak47 | 524 | 632 |
| pump | 651 | 905 |
| cedar | 694 | 612 |
| tube | 559 | 905 |
| border | 905 | untested |
| arc | 905 | untested |

These single-seed measurements establish a regression baseline. They do not establish typical human survival time. The 1,200-second endurance script uses a different path and revives on death to exercise late behavior. It recorded four revives, 1,971 kills and 82 enemies at peak after tuning. Measure actual drawing time separately from the Node stress test.

For new builds vary seeds, map, equipment condition, stationary versus mobile routing, collection radius and extraction strategy. Track first damage, first death, elite kills, cash per minute and net gear depreciation. Verify that a sidearm-only profile can still loot and extract.
