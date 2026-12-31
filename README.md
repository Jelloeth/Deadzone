# Dead Sector

Double-click **Dead Sector.html** to play offline in a current desktop browser. The file includes every asset and requires no install or server. Keep the same file location and browser profile for local saves. Private browsing, clearing site data, moving the file or changing origin can separate or erase progress. Local file storage behavior varies by browser. A stable localhost origin is preferable for long campaigns.

## First sortie

Open Loadout, select the Surplus Vest and equip it. Return to Deployment and start in the Industrial Belt. Walk east to the first maintenance chest and press E twice. Watch the carry meter. Loot is only yours after evacuation.

| Input | Action |
| --- | --- |
| WASD, Shift | Move, sprint |
| Q, mouse | Switch auto/manual aim. Click for semi-auto, hold for automatic fire in manual mode |
| 1, 2, 3, R | Primary, secondary, sidearm, reload |
| Space, F | Tactical device, dressing after medical station upgrade |
| E, Tab | Search, take all, activate beacon or manage backpack |
| Esc, X | Pause or resume, hold X inside an exit to wait |

Activate the beacon 84 m east to call the lift. The lift opens at 01:30 or upon activation if later. The west gate opens automatically at 03:00. Follow green guidance and stay inside until the timer completes. Sell at Market, inspect and repair at Loadout, and deliver goods at Hideout. Settings live under Controls and in the pause menu.

## Development

Use Node 22.12+ or a newer supported release and npm. This workspace already contains installed packages. On a fresh checkout, run `npm ci` once with network access.

- `npm run dev` starts Vite. Open the printed local address.
- `npm test` runs the Node simulation and catalog suite.
- `npm run build` produces the static site in dist and rebuilds the standalone HTML in the root. Serve dist over HTTP or use the root file directly.
- `node tests/browser.js` exercises the standalone build with Playwright and installed Microsoft Edge. It writes screenshots under tests/captures.
- `node tests/route.js` compares weapons. `node tests/endurance.js` runs an accelerated 20-minute simulation.

Append `#editor` to the game address for the [catalog workshop](docs/AUTHORING.md). The debug range never writes raid results. Applying workshop data changes the active browser's catalog. Export your work before restoring defaults.

## Project guide

- [Game design](docs/GAME_DESIGN.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Content authoring](docs/AUTHORING.md) and [catalog schemas](docs/CATALOG.md)
- [Balancing and tests](docs/BALANCING.md)
- [Roadmap and limitations](docs/ROADMAP.md)
- [Development conventions](AGENTS.md)
