# Real roles and how ASCENT uses them

**Status:** approved by the project owner on 27 December 2026. Step A is built. The other steps are not built unless marked _in game_.

**Evidence:** facts carry a link. They come from search excerpts, because this environment could not open the NASA and BLS pages. Check the linked page before quoting a fact in the game. Everything under "In the game" is a design idea, not a claim about the real job.

## Main finding

Before step A, the ladder ran Engineering Intern → Junior Scientist → Aerospace Engineer → Senior Research Scientist → Mission Director. Real careers don't alternate like that. Engineering, science and flight operations are separate paths with different daily work. A recruitment site describes [separate scientist and engineer sequences](https://zerogtalent.com/blog/nasa-careers-2026), though I found no official NASA description of a dual ladder.

**Recommendation:** share the first two ranks, choose a path at the third, and meet again at Mission Director.

| Rank | Engineering        | Science                | Operations        |
| ---- | ------------------ | ---------------------- | ----------------- |
| 1    | Engineering Intern | same                   | same              |
| 2    | Test Engineer      | same                   | same              |
| 3    | Aerospace Engineer | Research Scientist     | Flight Controller |
| 4    | Chief Engineer     | Principal Investigator | Flight Director   |
| 5    | Mission Director   | same                   | same              |

A real research scientist usually arrives through a doctorate and postdoctoral work, not a test stand. The shared start is a deliberate simplification. The game can explain it as an agency rotation programme.

## The roles

### 1. Engineering Intern

**Real job:** assists engineers with [research, design, test and evaluation](https://www.nasa.gov/careers/pathways/) under guidance. One Stennis intern worked on [test stand camera systems](https://www.nasa.gov/general/from-service-to-space-systems-a-pathways-journey-to-nasa/).

**In the game:** supervised jobs with a small set of parts. _In game:_ Static Fire and First Flight. Add a mentor, Mara, who signs off each launch. If the rocket can't meet the objective she asks "Are you sure?" once, without giving the answer.

### 2. Test Engineer

**Real job:** writes [test procedures and hazard analyses](https://www.wearedevelopers.com/jobs/ext/2190148-test-engineer), runs static fires, watches telemetry and leads the data review. Tests have preset limits that stop them automatically. NASA's January 2021 SLS core stage firing [ended at 67.2 seconds](https://www.nasa.gov/blogs/artemis/2021/01/19/green-run-update-data-and-inspections-indicate-core-stage-in-good-condition/) when a hydraulic reading crossed a limit that was deliberately conservative.

**In the game:** make testing worth doing.

- Every engine's true thrust differs slightly from its label. Launching untested means predicting with an uncertain number.
- The player spends a test firing to measure it. The gauge is noisy, so a longer burn gives a better average.
- The player sets the shutdown limit. Too tight ends a healthy test early, too loose risks the engine.
- Variation comes from a saved seed, so results are repeatable and never change on reload.

### 3a. Aerospace Engineer

**Real job:** [designs, develops and tests](https://www.bls.gov/ooh/architecture-and-engineering/aerospace-engineers.htm) aircraft and spacecraft, usually with a speciality such as structures, propulsion or guidance. Structures are designed with a safety factor. [1.4 on ultimate load](https://ntrs.nasa.gov/citations/20150003482) has been used on various spacecraft, against 1.5 for aircraft.

**In the game:** trade studies. Parts gain a load limit. Compare two saved designs side by side, then choose between lighter and stronger. A design below the safety factor is flagged at review.

### 3b. Research Scientist

**Real job:** [designs experiments, analyses data and seeks funding](https://www.bls.gov/ooh/life-physical-and-social-science/physicists-and-astronomers.htm), usually in a team with engineers and technicians.

**In the game:** the flight is a means to get data. The player picks an instrument and the conditions it needs, such as time above an altitude or a gentle ride. Better data pays more and can open follow-up contracts. _Partly in game:_ Heavy Eyes and Gentle Hands come from a scientist client.

### 3c. Flight Controller

**Real job:** an expert in one system who [advises the flight director](https://ntrs.nasa.gov/api/citations/20110014997/downloads/20110014997.pdf). The flight dynamics officer [monitors the trajectory](https://www.nasa.gov/missions/artemis/orion/artemis-i-mission-control-at-a-glance). Controllers rehearse in long simulations.

**In the game:** live decisions during the run. The player watches a predicted path against the plan and calls engine cutoff or abort. Practice sims have injected faults and cost nothing.

### 4a. Chief Engineer

**Real job:** closest to a lead systems engineer, who shapes the [architecture, requirements and trade-offs](https://www.nasa.gov/wp-content/uploads/2023/11/fundamentals-systems-engineering-burkhard-110123.pdf). Reviews ask whether the design works on paper (PDR), whether it is ready to build or test (CDR) and whether it is ready to fly (FRR). One NASA presentation shows mass margin shrinking from 25% early on to 3% at launch.

**In the game:** a multi-part project with those three reviews. Payload mass grows between reviews, so a design with no spare margin has to be reworked.

### 4b. Principal Investigator

**Real job:** the scientist [accountable for the investigation](https://explorers.larc.nasa.gov/PDF_FILES/26-GPR7120.3B.pdf), including the data analysis. On PI-led missions this includes final say on cost at project level.

**In the game:** the player writes the contract. They choose a science goal, instrument and budget, then submit it. Ambitious proposals pay more and are harder to fly.

### 4c. Flight Director

**Real job:** has [overall responsibility for the mission in flight](https://ntrs.nasa.gov/api/citations/20110014997/downloads/20110014997.pdf) and polls controllers before major events. Initial certification can take [up to 16 months](https://www.nasa.gov/flight-director-faq/), and earlier flight control experience is common but not required.

**In the game:** the go/no-go poll. Each console reports go, no-go or a concern with a number behind it. The player holds, fixes the problem or continues.

### 5. Mission Director

**Real job:** titles vary by organisation. In NASA's launch policy the Spacecraft Mission Director [gives the spacecraft's "Go"](https://explorers.larc.nasa.gov/APSMEX26/SMEX/pdf_files/N_PD_8610_024C_chg3.pdf) in the final launch poll. NASA's role guide says that at some centres the Mission Director [takes on many project manager duties after launch](https://nodis3.gsfc.nasa.gov/NPD_attachments/CommonRoles_January2023.html).

**In the game:** run a season instead of one flight. Choose which contracts to accept, split a shared budget and assign staff met earlier in the story. Give the final go. This replaces the current ending, where the title is only a reward.

## Supporting cast

| Real role              | What they do                                                                                                                                           | In the game                                                        |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------ |
| Launch Director        | [Plans and manages the countdown](https://www.nasa.gov/people/kennedy-biographies-blackwell-thompson/)                                                 | Runs the countdown before launch                                   |
| Range Safety Officer   | Can [end a flight](https://en.wikipedia.org/wiki/Range_safety) that becomes dangerous                                                                  | Sets the abort limits. Fits Juno Reyes                             |
| Launch Weather Officer | [Forecasts the chance of breaking launch rules](https://foxweather.com/earth-space/forecasting-for-a-rocket-launch-begins-months-before-liftoff)       | Gives odds for each launch window: go now or wait                  |
| Technician             | [Builds, instruments and measures](https://www.bls.gov/ooh/architecture-and-engineering/aerospace-engineering-and-operations-technicians.htm) hardware | Warns about part condition. Matches the Propulsion tech background |

Mission control [takes over from the launch team](https://www.nasa.gov/missions/artemis/orion/artemis-i-mission-control-at-a-glance) around booster ignition. That is a natural point to switch from countdown to flight screens.

## Rules for every role

- A role changes what the player decides, never the physics.
- Each new rank adds one new kind of decision and keeps the earlier ones.
- Any randomness is seeded, shown as uncertainty beforehand and explained in the debrief.
- Every path must be finishable, with tests proving it, as the current career is.
- No quizzes. Job knowledge appears as tools, dialogue and consequences.

## Build order

| Step      | Adds                                                     | Roles it makes real                    | Needs                                          |
| --------- | -------------------------------------------------------- | -------------------------------------- | ---------------------------------------------- |
| A (built) | Engine variation, test firings, shutdown limits, mentor  | Intern, Test Engineer                  | Seeded noise. Current flight physics is enough |
| B (built) | Fuel burn, engine cutoff, drag, descent, live calls      | Flight Controller                      | New flight physics with analytic checks        |
| C         | Path choice, load limits, instruments, design comparison | Aerospace Engineer, Research Scientist | Step B and a save migration                    |
| D         | Reviews, proposals, go/no-go poll, weather               | Chief Engineer, PI, Flight Director    | Step C                                         |
| E         | Season, budget and staff                                 | Mission Director                       | Step D                                         |

Start with A. It gives the first two ranks their own work without waiting for new flight physics. Rank names should change in step C with the path choice, so existing saves migrate once.

## Not confirmed

- No source gave an official definition of a shared or dual NASA career ladder.
- Mission Director duties differ between sources and eras.
- Test limits are called "redlines" in some rocketry writing, but the sources found here did not use the word. The game should say "shutdown limit".
