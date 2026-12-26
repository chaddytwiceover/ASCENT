# ASCENT — Flight Dynamics Lab

A local, single-page rocket building and launch game. The physics is real and pitched so an IB or first-year college student can follow it. Use Node 24 and npm 11. Run `npm ci`, then `npm run dev` and open the printed URL at /. No keys or backend required.

Choose Nominal launch, Underpowered or Balanced forces, or edit the SI inputs. Predict liftoff, start and compare the three traces. Reset clears the experiment and enables editing. Runs end after 10 simulated seconds. Reload discards state.

## Checks

Run `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` and `npm run smoke`. Playwright uses system Chromium at /usr/bin/chromium if present. Otherwise install the browser with `npx playwright install chromium`. The smoke suite starts Vite on port 5174 and writes screenshots in /tmp. Production output goes to dist/.

The entry point is src/main.tsx. The dashboard consumes the independent src/game engine. See [science notes](docs/SCIENCE_MODEL.md) and [milestones](docs/PROGRESS.md).

## Asset credits

Original SVG launch scene and ASCENT mark. Lucide icons (ISC, including Feather icons under MIT), IBM Plex Mono and Barlow Condensed (SIL OFL 1.1) are bundled from npm. See installed packages for license texts.

## Flight view

The launch renders in 3D from the running simulation. Switch between Pad, Chase and Onboard cameras or the 2D schematic at any time, including while paused. An assembled design flies as built. Presets and manual values show the default vehicle. If WebGL is unavailable or lost, the schematic takes over and the run continues. With reduced motion enabled the view starts on the still schematic.

## Vehicle assembly

Choose **Assemble vehicle** before starting a run. Select one part per slot. Drag to orbit, Shift-drag to pan, or use two fingers to pan and pinch to zoom. Focus the canvas and press arrow keys to pan or Shift with arrows to orbit. Zoom buttons and Reset view are also available. With WebGL unavailable, the editor shows a static schematic.

**Use design** copies the assembled mass and thrust to the experiment. Editing either value manually or choosing a preset detaches the design. Reopening assembly starts from the last applied stack in this session. Closing without applying discards draft changes. Reset a run before editing again.

The procedural 3D model uses Three.js and OrbitControls (MIT). Rendering loads on demand.
