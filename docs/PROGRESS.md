# Implementation log

## Phases 0–1

The workspace had no application, existing package manager metadata, AGENTS.md or usable Git checkout. Initialized a strict TypeScript, React and Vite application with pinned npm dependencies. Added typed quantities, validation, deterministic simulation, dashboard, SVG artwork and plots, keyboard controls, model guide and automated tests.

- npm run lint and npm run typecheck passed.
- npm test passed all 8 tests including analytical, pad contact, clock, lifecycle, validation and UI checks.
- npm run build passed. JS bundle 76.37 kB gzip. Vite ignored two Lucide client directives.
- npm run smoke passed all 4 Chromium cases at widths 1440, 820, 390 and 320 px including keyboard or touch launch, completion, reset, pause, resume, abort and console checks. Fixed an ambiguous test selector and narrow input clipping during verification.

Browser coverage uses emulated viewports. Physical devices, additional browsers and a full accessibility audit remain unverified. No deployment or merge. The current diagnostic uses a schematic scene, fixed forces and transient runs. Next milestone is a constrained 3D assembly workflow with a fictional component catalog, validated compatibility, keyboard and touch selection and verified mass totals.

## Phase 2

Added ten fictional parts across five slots, live totals, compatibility feedback and an explicit handoff to the simulator. A lazy Three.js viewport supports orbit, pan, zoom and a 2D fallback. Designs remain in memory. The original SVG still represents all designs during flight.

Lint, strict type checking, build and 10 unit/UI tests passed, including all 32 combinations. The lazy 3D bundle triggers Vite's size advisory at 559 kB minified (139 kB gzip). The existing Lucide warnings remain. Browser verification covers keyboard WebGL editing, touch selection with WebGL disabled and four dashboard viewport sizes. Physical touch hardware remains untested.

Next milestone is the simulation-driven 3D flight view with camera switching, retaining the schematic fallback.

## Phase 3

Replaced the flight SVG with a 3D launch site driven by the running simulation. Added Pad, Chase and Onboard cameras, a true-scale altitude ruler, a time, altitude and mass readout and render interpolation. Assembled designs now fly as built. The SVG remains as the schematic option, the reduced-motion default and the fallback when WebGL is missing or lost mid-run. Hangar and flight share one vehicle builder.

Lint, strict type checking, build and 12 unit/UI tests passed. All 9 Chromium cases passed. They compare the drawn altitude with telemetry when paused, complete, grounded and reset, across cameras and after switching to the schematic and back. The flight scene adds 4 kB to the existing lazy Three.js bundle, and the size advisory remains.

Frame rate on real GPUs and physical devices is unmeasured, since checks used software rendering. There are no graphics quality presets yet. Runs still end at 10 s with fixed mass and thrust.

## Direction

26 December 2026: the project owner clarified that ASCENT is a career-simulation RPG, not an educational game. Its science should be understandable at IB and college freshman level. The blueprint is now version 1.1 with grading, competencies, curriculum and teacher features removed.

## Phase 4

Added the career: character creation with three backgrounds, five ranks, six contracts from named characters, a parts workshop with refunds, altitude calls with a one-time bonus, debriefs with the physical reason, a flight log and saved progress. Added three parts: Pulse 450, Frost cell and Halo frame. The original dashboard became the sandbox. The pad camera now pulls back and zooms as it tracks.

Saves use localStorage instead of the suggested IndexedDB because a career is a few kilobytes. XP, points and rank are derived from history rather than stored. A damaged save is copied aside and explained.

Unit tests fly the full career for every background without bonuses, and check that contracts pay once, refunds, launch blocks and damaged saves. Browser tests play from character creation to the first promotion at 1440 and 390 px, including a failed flight, a retry and a reload.

Open items: contract balance needs human playtesting. Leaving the page mid-flight discards that flight without logging it. There is no save export, sound or graphics quality setting.

Next milestone is chapter 2: fuel burn, engine cutoff, drag and descent, which gives contracts more to vary than mass and thrust.

## Role research

Researched the real jobs behind each rank and supporting character. Findings, a proposed three-path ladder and a build order are in CAREER_ROLES.md. The proposal awaits the project owner's decision and no code has changed.

## Visual identity proposal

Researched game interface design (`reports/Game interface and visual identity.md`) and proposed an identity, The Working Chart, in `docs/identity/`. It covers logo, colour, type, components and mockups for desktop, portrait phone and landscape phone. No game code uses it yet. Not tested with players or on physical phones.

## The Working Chart in the game

The project owner approved the identity and the three-path career on 27 December 2026. Every screen now uses the identity, in day and night, with separate arrangements for desktop, portrait phone and landscape phone. The hub, contracts, hangar and log are separate places. Missions fill the screen. The player's call appears in the 3D scene, on the altitude scale and in the debrief.

## Career step A: test firings

Engines vary by up to 3% from their labels. Test Engineers, the rank formerly called Junior Scientist, can spend two firings per contract to measure one, choosing burn time and shutdown limit. Mara questions hopeless launches until Aerospace Engineer. Three goals dropped slightly so every contract stays achievable with the weakest engine: Heavy Eyes 150 to 140 m, Gentle Hands 100 to 90 m and The Director's Flight 600 to 570 m. The one-time call bonus now also needs the contract to be met.

Saves moved to version 2. Version 1 careers upgrade on load, keep their history and get a seed from their name.

Unit tests finish the career with every background across five seeds, including ones picked for nearly the weakest and strongest engines, and check that estimates are honest and the shutdown limit is a real trade-off. Browser tests play from recruit to a test firing on desktop, portrait and landscape.

Open items: difficulty needs human playtesting. Physical phones and real GPU frame rate are untested. Leaving mid-flight still discards the flight.

Next milestone is step B: fuel burn, engine cutoff, drag and descent.

## Mobile pass

A review of the phone build on 28 December 2026 found the launch controls off screen, flights lost to interruptions, no offline play and flat launches. All four are addressed.

- The next step stays pinned on phones: Sign and accept, Go to the pad, and the altitude call with Launch.
- A flight pauses when the page is hidden and is stored under `ascent.flight`. It resumes only for the same rocket. Going back mid-flight asks, and leaving logs an abort.
- A web manifest and a small service worker make the build installable and playable offline. `vite.config.ts` writes the exact file list for each build. Pages load from the network first, so updates arrive on the next online visit.
- Launches count down from three. Engine sound and cues are synthesised in `src/sound.ts`. Shake follows simulation time and respects reduced motion.

Browser tests cover each of these on an emulated iPhone 13 in Chromium. Not tested: real phones, Safari, how the sound comes across on phone speakers, battery use and frame rate. There is still no cloud save or save export.

Next milestone is step B: fuel burn, engine cutoff, drag and descent.

## Step B: full flights

Career flights now run from ignition to touchdown, with propellant burn, air drag, a coast to the peak and a parachute descent. The physics is in `src/game/ascent.ts` and `Flight`, and `docs/SCIENCE_MODEL.md` describes it. The sandbox keeps the ten-second model.

- **Flight controller work.** The briefing takes an optional engine cutoff. In flight, "Peak if cut now" predicts the peak with drag, and **Cut engine** stops the engine. A cut by hand can meet a contract but earns no prediction bonus, since it can steer the peak onto the call.
- **Contracts.** There are now eight. Ceiling (a slot between 1,000 and 1,600 m) and Hang Time (100 s above 2,000 m) are new. Static Fire needs a cutoff, because the issued rocket gets light enough to lift after about 36 s. Gentle Hands caps acceleration, which rises as the tank empties. Every altitude goal was retuned.
- **Screens.** Readouts show the predicted peak and propellant left. Speeds go up to 10×, and **Skip to landing** finishes the descent at once. The 3D view shows a parachute. The debrief chart shows the whole flight and when the engine stopped, and the log shows the burn.
- **Saves.** Saves move to version 3. Older flights become ten-second burns in the log. Completed contracts stay completed, and Ceiling and Hang Time open for careers already past them.

Tests check the physics against the rocket equation, the drag coast formula and parachute terminal speed. They finish the whole career with every background, including near the weakest and strongest engines, and play the first four contracts in the browser at three screen sizes, one with a cut by hand.

Not done: the sandbox has no fuel or drag. Nobody has playtested the difficulty. Flights now last up to about 7 minutes at 1×, so the skip button matters.

Next milestone is step C: career paths, load limits, instruments and design comparison.
