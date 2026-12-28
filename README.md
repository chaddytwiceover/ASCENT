# ASCENT

A career RPG about building and launching rockets, played in the browser. You join the Meridian Flight Agency as an intern, take contracts, buy parts and work up to Mission Director. Real physics decides every launch, at a level an IB or first-year college student can follow.

Use Node 22 or 24. Run `npm ci`, then `npm run dev` and open the printed URL. No keys or backend required.

## Career

Create a character and pick a background with a perk. Accept a contract, fit parts in the hangar, call the peak altitude you expect, optionally set an engine cutoff, then launch. The engine burns until the tank runs dry or you stop it. The rocket gets lighter as it burns, coasts to its peak against air drag, then comes down under a parachute. During the burn a readout shows where it would peak if you cut the engine now, and a **Cut engine** button stops it. A flight with a cut by hand can still meet the contract, but it earns no prediction bonus. Your call shows as a magenta line in the sky, and the debrief opens with how close you came. Contracts pay XP and research points once. XP raises your rank, which unlocks parts, and points buy them. Parts that aren't fitted refund in full. A failed flight costs nothing. Progress saves in this browser.

## On a phone

The production build installs from the browser's menu and then runs offline. Leaving the app pauses the flight, and reopening it returns to the same moment. Going back mid-flight asks first, because leaving logs an abort. Launches have a three-second countdown you can skip or hold, plus engine sound, vibration where the browser supports it, and camera shake. The speaker button turns off sound and vibration. Reduced motion turns off the shake.

## Test stand

No engine matches its label exactly. Each one is up to 3% stronger or weaker, fixed for that career and contract. From Test Engineer you get two test firings per contract. Pick a burn time and a shutdown limit: longer burns measure thrust better, but the pump heats up and may run away. Until Aerospace Engineer, Mara also questions a launch that can't meet its terms.

## Sandbox

Open **Sandbox** for free flight with every part and no objectives. Choose Nominal launch, Underpowered or Balanced forces, or edit mass and thrust in SI units. Reset clears the run and enables editing. Sandbox work isn't saved.

## Checks

Run `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` and `npm run smoke`. Playwright uses system Chromium at /usr/bin/chromium if present. It also checks /opt/pw-browsers/chromium. Otherwise install the browser with `npx playwright install chromium`. The smoke suite starts Vite on port 5174 and a production preview on port 4174 and writes screenshots in /tmp. Production output goes to dist/.

The entry point is src/main.tsx. Career rules are in src/game/career.ts and saves in src/storage.ts. The screens use the independent src/game engine. See [science notes](docs/SCIENCE_MODEL.md) and [milestones](docs/PROGRESS.md).

## Asset credits

Original SVG launch scene, portraits and ASCENT mark. The look follows [the visual identity](docs/identity/README.md). Sounds are synthesised in the browser. Lucide icons (ISC, including Feather icons under MIT), Special Gothic, Atkinson Hyperlegible Next and B612 Mono (SIL OFL 1.1) are bundled from npm. See installed packages for license texts.

## Flight view

The launch renders in 3D from the running simulation. Switch between Pad, Chase and Onboard cameras or the 2D schematic at any time, including while paused. The rocket carries your rank on its livery. An assembled design flies as built. Presets and manual values show the default vehicle. If WebGL is unavailable or lost, the schematic takes over and the run continues. With reduced motion enabled the view starts on the still schematic.

## Vehicle assembly

Open the **Hangar** in a career or **Assemble vehicle** in the sandbox before starting a run. Select one part per slot. Drag to orbit, Shift-drag to pan, or use two fingers to pan and pinch to zoom. Focus the canvas and press arrow keys to pan or Shift with arrows to orbit. Zoom buttons and Reset view are also available. With WebGL unavailable, the editor shows a static schematic.

In the sandbox, **Use design** copies the assembled mass and thrust to the experiment. Editing either value manually or choosing a preset detaches the design. Reopening assembly starts from the last applied stack in this session. Closing without applying discards draft changes. Reset a run before editing again.

The procedural 3D model uses Three.js and OrbitControls (MIT). Rendering loads on demand.
