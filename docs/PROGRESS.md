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

26 December 2026: the project owner clarified that ASCENT is not an educational game. Its science should be understandable at IB and college freshman level. Where the blueprint calls for grading, competencies or lesson content, confirm scope before building it.

Next milestone is the First Flight mission loop: briefing, prediction, result with its physical reason, retry and saved designs and history.
