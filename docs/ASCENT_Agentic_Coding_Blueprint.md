# ASCENT — Aerospace Career RPG

## Agentic coding blueprint and game specification

**Version:** 1.1 | **Status:** In development, see PROGRESS.md | **Science level:** understandable to an IB student or college freshman

> **Scope change, 26 December 2026 (project owner):** ASCENT is a career-simulation RPG, not an educational game. Grading rubrics, competencies, curriculum mapping and teacher features are removed. IB / freshman level describes how complex the science may get.

> This file is the coding agent's project brief, implementation contract, and acceptance checklist. Build an original, scientifically grounded spaceflight career RPG, not a replica of an existing game. ASCENT is a working title; use a fictional space research agency and original branding. The experience is not an official NASA product.

## 1. Product vision

The player is an aerospace scientist advancing from research intern to mission director. They investigate phenomena, use equations to make predictions, assemble virtual spacecraft, run simulated experiments, launch missions, analyze telemetry and revise designs.

**Design promise:** Real physics decides every outcome, so understanding it makes the player better at the job. There are no quizzes or lessons.

- Genre: career-simulation RPG built on 3D engineering and spaceflight.
- Platform: browser-first desktop/laptop; responsive tablet support and functional touch controls. Phones are a secondary target.
- Audience: players who enjoy space, building and management games. The science stays within reach of an IB student or college freshman.
- Tone: contemporary scientific realism, accessible language, professional mission control, no cartoon mascots required.
- Setting: fictional civilian research agency with Earth observation and exploration missions.
- Scope boundary: virtual game models only; no real-world propulsion manufacturing, propellant recipes, weapon systems or construction instructions.

## 2. Implementation directive for the coding agent

1. Inspect the existing repository, README, AGENTS.md files, package manager, scripts and tests before modifying anything.
2. If greenfield, initialize the stack defined below. If an existing compatible stack exists, preserve it unless migration has a documented benefit.
3. Build the vertical slice first. Do not begin by generating every screen, mission or asset.
4. Implement one coherent end-to-end workflow per milestone. Keep modules typed, testable, documented and small.
5. Do not pretend an unfinished feature works. Use clearly labeled unavailable states for genuinely deferred features, not fake controls, telemetry or placeholder success.
6. Preserve user-created content and existing working features. Do not overwrite unrelated changes.
7. Use local deterministic fixtures and seeded randomness; never require an AI service or API key for core gameplay.
8. Run lint, type checking, unit tests, production build and browser smoke tests before marking a milestone complete.
9. Report what changed, test results, known limitations and the next highest-priority task. Do not claim deployment or merge unless verified.
10. Keep an implementation log in docs/PROGRESS.md and update this specification only when scope changes are authorized.

## 3. Core loop and game states

Mission briefing → preflight prediction → virtual assembly → simulation → telemetry analysis → revision → mission report → XP, research points, promotion and unlocks.

State machine:

```text
BOOT → HOME → BRIEFING → DESIGN → PREFLIGHT → READY
                                            ↓
                                        SIMULATING
                                            ↓
                            SUCCESS / FAILURE / ABORT
                                            ↓
                                        DEBRIEF
                                            ↓
                                REVISE or NEXT MISSION
```

- Preflight flags invalid configurations and explains why.
- Launch starts only after a user action, never automatically.
- Pause freezes simulation time, resume continues the same physical state.
- Reset restores initial state; retry returns to the same design with previous report available.
- A failed mission costs nothing but the attempt. It is never game over.
- Mission results derive from simulated state and objectives, not scripted animation.

## 4. MVP: first playable vertical slice

Implement a self-contained **First Flight** mission in a fictional virtual test environment.

The player must assemble a one-stage virtual rocket, predict whether it lifts off, run a vertical-flight simulation, and compare prediction to result.

### Required screens

| Screen       | Required interactions                                                                                                      |
| ------------ | -------------------------------------------------------------------------------------------------------------------------- |
| Home         | Continue, start new session, career/sandbox mode, settings                                                                 |
| Briefing     | Mission objective, client, success conditions, rewards                                                                     |
| Assembly     | 3D inspection orbit/pan/zoom, choose abstract engine/tank/body/payload modules, live mass and thrust-to-weight calculation |
| Preflight    | Prediction inputs, validity checks, warnings, launch/reset                                                                 |
| Flight       | 3D vehicle, camera switching, pause/resume, time scale, live altitude/velocity/acceleration/mass telemetry, abort          |
| Debrief      | Result and reason, prediction vs. measured result, plots, rewards, promotion, revise/replay                                |
| Headquarters | Character, rank, contract board, parts workshop, current rocket and flight log                                             |

### MVP exclusions

No full planetary sandbox, multiplayer, real-time NASA feeds, procedural solar system, player avatars, walkable facility, detailed fluid dynamics, advanced staging, real propulsion design or paid assets requirement. These are not prerequisites for a satisfying initial release.

### MVP success criteria

- Launchable and underpowered designs are both possible.
- Underpowered designs remain grounded rather than sinking below the terrain.
- Simulation readings, graph points and final report agree.
- Player can revise an unsuccessful design and rerun the mission.
- A reload restores the saved design and completed mission history.
- Every displayed scientific value includes a unit and appropriate precision.
- A player can finish the first mission without reading external documentation.

## 5. Recommended stack

| Layer       | Technology                                                        |
| ----------- | ----------------------------------------------------------------- |
| UI          | React, TypeScript (strict), semantic HTML, CSS                    |
| Build       | Vite                                                              |
| 3D          | Three.js + React Three Fiber; Drei helpers where useful           |
| State       | Zustand or equivalent small typed store                           |
| Physics     | Pure TypeScript deterministic simulation, independent of renderer |
| Graphs      | Recharts or lightweight Canvas plots                              |
| Persistence | IndexedDB, versioned JSON schemas                                 |
| Tests       | Vitest, Testing Library, Playwright                               |
| Hosting     | Static Vercel build; local dev without cloud dependencies         |

Use the repository's package manager and lockfile. Pin compatible versions when initializing. Avoid installing overlapping libraries. Prefer procedural geometry and authored reusable materials for the first prototype; later import optimized original glTF/GLB art.

### Architectural boundaries

```text
src/
  app/                    shell, routes, initialization, error boundaries
  game/
    domain/               typed vehicle, mission, units, telemetry models
    simulation/           pure equations, integrator, events, fixed clock
    catalog/              fictional virtual component definitions
    missions/             objectives, predicates, seeded scenarios
    progression/          ranks, rewards, unlock rules, career state
  features/
    briefing/
    assembly/
    flight/
    debrief/
    progress/
    settings/
  rendering/              R3F scenes, cameras, vehicle visuals, effects
  components/             reusable accessible UI, plots, unit labels
  persistence/            save migrations, storage adapters
  content/                characters, briefings, mission metadata
  tests/                  integration fixtures
docs/
  PROGRESS.md
  SCIENCE_MODEL.md
  CONTENT_GUIDE.md
public/assets/
```

Dependency direction: UI/rendering → game application state → domain/simulation. Simulation must not import React, WebGL, DOM, storage or rendering code. Views read simulation snapshots; visuals never supply authoritative physical state.

## 6. Scientific model

Use SI units internally: kg, m, s, N, m/s and m/s². Convert only at presentation boundaries. Maintain a unit glossary and document assumptions in docs/SCIENCE_MODEL.md.

### Level 1: vertical-flight fundamentals

Covers Newton's laws, force balance, mass, gravity and acceleration.

Use a clearly documented, abstract model:

- Total mass is the sum of the virtual components and remaining simulated fuel.
- Weight is W = m × g.
- Thrust-to-weight ratio is T / W.
- Vertical acceleration in the simplest airborne model is a = T/m − g.
- Use g = 9.81 m/s² for the initial near-surface lessons.
- On the pad, when upward force does not exceed weight, ground contact balances the resultant downward force.
- Integrate velocity and altitude on a fixed simulation step; stop descent at the ground.
- Add optional abstract fuel depletion, thrust cutoff and atmospheric resistance only after baseline tests pass; explain each additional assumption in the UI.
- Use virtual catalog parameters, not specifications for building functioning real-world vehicles.
- Distinguish instantaneous acceleration from velocity and altitude; crossing the altitude target is not automatically orbital insertion.

Example analytical regression fixture (constant mass, constant thrust, no drag):

- m = 20,000 kg; T = 300,000 N; g = 9.81 m/s².
- T/W ≈ 1.529; airborne acceleration = 5.19 m/s².
- Starting from rest, at t = 10 s, v ≈ 51.9 m/s and h ≈ 259.5 m.
- Analytical method or numerical method with documented convergence tolerance must reproduce these values.
- Underpowered fixture: m = 20,000 kg and T = 150,000 N stays at h = 0 during supported ground contact.

### Level 2: flight and energy

Add simplified virtual mass changes, atmospheric effects, energy, vectors, measurement uncertainty and repeatable scenario comparison. Separate the ideal model from more realistic assumptions. Avoid presenting model predictions as measured real-world data.

### Level 3: orbital mechanics

Introduce gravity as a central acceleration, vector states, orbital energy, circular orbits and conceptual maneuvers through abstract simulation controls. Use a simplified two-body model and validate against analytic circular-orbit benchmarks. Report model limitations and energy drift. Separate planetary rendering scale from physical coordinates.

Later missions may introduce lunar and planetary environments, using documented reference constants after independent source verification. Do not claim exact ephemerides or NASA-grade fidelity.

### Simulation runtime contract

- Fixed physics step (initial default 1/120 simulated second, configurable and tested).
- Render interpolation and chart sampling are separate from numerical updates.
- Real-time frame delta feeds an accumulator; cap work per frame and surface overload rather than silently skipping physics steps.
- Time acceleration advances the same simulation clock through fixed steps; it must not change mission outcomes merely by changing frame rate.
- Publish snapshots at bounded rates (e.g., UI 10 Hz; telemetry 5–10 Hz) and interpolate visuals.
- Pause, reset and abort are deterministic commands.
- Seed any experimental noise; distinguish noisy instrument readings from underlying simulated state.
- Stop or flag non-finite values, negative mass, impossible states and invalid component combinations rather than allowing cascades of NaN.
- Retain bounded, downsampled telemetry for long sessions.

### Types and interfaces (illustrative)

```ts
type Phase = "pad" | "flight" | "landed" | "aborted" | "complete";

interface FlightSnapshot {
  timeS: number;
  altitudeM: number;
  velocityMps: number;
  accelerationMps2: number;
  massKg: number;
  thrustN: number;
  phase: Phase;
}

interface Simulation {
  reset(config: ValidatedScenario): FlightSnapshot;
  step(dtS: number): FlightSnapshot;
  snapshot(): Readonly<FlightSnapshot>;
}
```

Define ValidatedScenario and related types in the domain; these interfaces are design guidance, not a complete code implementation.

## 7. Rocket assembly and component catalog

A visual modular editor with snap points, compatibility checks and an inspectable virtual catalog.

Component categories: nose/body, payload, abstract propulsion module, simulated resource tank and structural modules. Each component has an ID, display name, fictional label, mass, compatibility tags, cost/research points, visual variant and a short description. Abstract propulsion modules expose simulated force values.

Requirements:

- Recompute total mass and validity from the actual selected configuration.
- Changes immediately update the 3D assembly and preflight estimates.
- Catalog version is recorded in saves; invalid stored selections are safely migrated or explained.
- Provide keyboard-accessible selection as an alternative to drag-and-drop.
- Never connect appearance to fictional performance unless the catalog explicitly specifies that property.
- MVP uses a constrained vertical stack, not a free-form CAD tool.

## 8. Mission catalog

Contracts come from named characters at the fictional Meridian Flight Agency and open in story order. Each has measurable objectives and may require particular parts.

| Chapter                              | Contracts                                                                          | What the player masters                          | Release |
| ------------------------------------ | ---------------------------------------------------------------------------------- | ------------------------------------------------ | ------- |
| 1 Test stand to Director             | Static Fire, First Flight, Heavy Eyes, Gentle Hands, Sprint, The Director's Flight | Thrust, weight, mass and acceleration trade-offs | MVP     |
| 2 Flight profile                     | Fuel burn, engine cutoff, drag and descent                                         | Changing mass, coasting, terminal speed          | Built   |
| 3 Edge of Space                      | High-altitude flights                                                              | Thin atmosphere and efficiency                   | 2       |
| 4 First Orbit, Earth Observer        | Reach orbit and run a satellite job                                                | Orbital speed and period                         | 3       |
| 5 Lunar Explorer, Planetary Research | Missions beyond Earth                                                              | Other gravity fields and planning                | 4       |

Difficulty comes from tighter objectives, required parts and budgets. Do not gate play behind explanations or quizzes.

## 9. Predictions and debrief

Before launch the player calls the altitude the rocket will reach. The first call on an untried mass and thrust earns a one-time bonus per contract when it lands within tolerance. Mission success never depends on the call.

Debrief must show:

1. Outcome and the physical reason, using the real numbers.
2. Each objective, the measured value and whether it was met.
3. The player's call, the result and the miss with units. The result may be zero, so percentages must handle a zero denominator.
4. XP, research points and any promotion.
5. Access to the altitude, velocity and acceleration plots.

There are no grades or scores for reasoning.

## 10. Career, progression and saves

Career tiers: Engineering Intern → Test Engineer → Aerospace Engineer → Senior Research Scientist → Mission Director.

- The player creates a character with a name and a background. Each background has one perk. Perks may change prices or tolerances, never the physics.
- Contracts pay XP and research points (RP) once. XP raises rank. Rank unlocks parts for sale, and RP buys them.
- No grinding, and no dead ends. Unused parts refund in full, and automated tests must show that every background can finish the career.
- No monetized progression, loot boxes or pay-to-win.
- Sandbox mode has every part and no objectives.
- Persist a schema-versioned character, rocket, purchases, completed contracts and flight log. Derive XP, RP and rank from that history.
- Later: export/import of validated JSON saves and CSV telemetry export.
- Confirm before deleting a career. Fall back safely from corrupted saves and keep a copy.
- No required login. The character name stays on the device.
- Persist preferences for reduced motion, contrast, units display and graphics quality.

## 11. Art, UX and accessibility

Follow the visual identity in `docs/identity/README.md`: a daylight working chart on the ground, dark plates in flight, and magenta only for the player's own choices. Avoid copying official NASA interface layouts, seals or game assets.

- Assembly: bright hangar, side catalog, central vehicle viewport, clear preflight panel.
- Flight: wide viewport, minimal HUD, prominent critical states, compact telemetry strip and expandable plots.
- Debrief: large legible comparison charts and actionable findings.
- Use semantic buttons and inputs, focus indicators, keyboard navigation and non-color-only status indicators.
- Respect reduced motion; allow camera shake, bloom, particles and audio to be disabled.
- Desktop/tablet UI must remain fully usable; on small phones use drawers and stacked telemetry instead of overlapping panels.
- Provide WebGL failure fallback with a 2D schematic and numeric flight controls where feasible.
- Create or license all artwork and sounds; maintain an asset attribution manifest. No copyrighted soundtrack or extracted game assets.

## 12. Performance and reliability

Objectives, not claims of guaranteed device performance:

- Target 60 FPS desktop at quality preset; a usable 30 FPS low-quality mode on representative lower-end mobile devices.
- Keep physics outcomes invariant under rendering performance and quality changes.
- Reuse geometry/materials, instance repeated objects, bound particles and dispose GPU resources on unmount.
- Use lazy-loading for 3D scenes and future missions; never preload all worlds.
- Use adaptive DPR and low/medium/high graphics presets.
- Prevent React rerenders on every physics tick; isolate telemetry updates and use refs for scene transforms.
- Record frame timings, physics lag, draw calls, scene transition memory and build size during testing.
- Establish actual baseline measurements before promising hardware support.

## 13. Development milestones and exit gates

| Phase         | Deliverables                                                           | Exit gate                                                             |
| ------------- | ---------------------------------------------------------------------- | --------------------------------------------------------------------- |
| 0 Foundation  | Repo audit, strict TS, routes, domain model, testing, docs             | Clean build and automated test run                                    |
| 1 Physics     | Fixed-step vertical simulation, events, fixtures                       | Analytical examples, ground contact, pause/reset and determinism pass |
| 2 Assembly    | Component catalog, 3D stack, compatibility, live totals                | Keyboard and touch-compatible design workflow; totals verified        |
| 3 Flight      | 3D launch, independent clock, camera and telemetry                     | No scripted success; actual simulator drives visuals and outcome      |
| 4 Debrief/MVP | Character, contracts, prediction, debrief, ranks, workshop, save/retry | A career runs end to end, including failure, retry and reload         |
| 5 Polish      | Performance, accessibility, responsive UI, original assets             | Device checks and no blocking defects                                 |
| 6 Expansion   | Chapter 2: fuel burn, cutoff, drag, descent                            | New physics matches analytic checks and contracts are winnable        |
| 7 Orbits      | Two-body integrator, orbit scenarios, camera scale                     | Analytic tests and energy-drift bounds documented                     |
| 8 Campaign    | Additional chapters, characters and career events                      | Content review, integration regression suite                          |

## 14. Test matrix

### Unit tests

- Mass sum and component compatibility.
- Unit conversions and zero/invalid input handling.
- Ideal analytical flight fixture.
- Underpowered rocket remains grounded.
- Fixed-step determinism across frame scheduling and time-scale settings.
- Pause/reset/abort and explicit terminal event behavior.
- One-time rewards, career solvability and zero-denominator error logic.
- Save schema validation, migration and corrupted-data recovery.
- Mission predicates, prerequisites and unlocks.

### Integration / browser tests

- New game → mission briefing → assembly → prediction → launch → debrief.
- Invalid configuration blocks launch with explanation.
- Underpowered attempt → revise → successful attempt.
- Pause/resume, camera changes and telemetry integrity.
- Persistence after reload, save export/import, telemetry CSV.
- Keyboard-only progression; touch layout at tablet and phone widths.
- WebGL unsupported/failure handling.
- No unexpected console errors or broken controls.

### Scientific review

Document every model, assumptions, units, validity domain, numerical tolerances, sources and known departures from reality. Keep accuracy claims proportionate to verified models.

## 15. Definition of done for every change

- [ ] Feature works in the intended UI, including error/empty states.
- [ ] Relevant behavior is covered by tests.
- [ ] Types, lint and production build pass.
- [ ] Numeric results and labels are truthful and unit-consistent.
- [ ] No regressions to saved games, controls or previous missions.
- [ ] Mobile/desktop accessibility checked as applicable.
- [ ] Source files, assumptions and progress documentation updated.
- [ ] Known limitations and next task documented.

## 16. Initial agent prompt

Read this entire blueprint and repository instructions. Start with phases 0–1. Inspect the repo first, then implement the smallest runnable foundation and independently test the pure vertical-flight simulation. Add typed units, scenario validation, simple diagnostic UI, analytical fixtures and documentation. Only after these gates pass, implement the assembly and complete First Flight vertical slice in subsequent milestones. Use existing project conventions where compatible. Build original visuals, preserve player agency, and never substitute superficial animations for calculated physical results. Report current project state, changed files, test commands/results, known defects and next prioritized tasks. Do not deploy, merge, or expand scope without the appropriate project authorization.

## 17. Open product decisions

Working assumptions chosen for this initial brief: fictional agency branding, desktop-first browser release, local-first single-player play, no mandatory backend, simplified real physics rather than research-grade aerospace simulation, and a vertical-flight-first MVP. Validate these with the project owner during development. Final title, hosted accounts and detailed art budget remain open.
