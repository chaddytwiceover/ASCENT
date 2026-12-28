# Ideal vertical motion

Source for constants, benchmarks and scope is the ASCENT v1.0 blueprint §6. For the underlying equations see OpenStax University Physics Volume 1, §§3.4 and 5.3 (constant acceleration and Newton's second law).

Up is positive. Time t is in seconds, height h in metres above the pad, velocity v in m/s and acceleration a in m/s². Start at rest at h = 0. Mass m in kg and upward thrust T in newtons stay constant. Weight W = mg uses g = 9.81 m/s². T/W is dimensionless. Input limits of 1–10,000,000 kg and 0–100,000,000 N are software guardrails.

At T ≤ W the pad supplies W − T, so net acceleration is zero. Otherwise a = (T − W)/m. With fixed forces and zero initial speed, descent cannot occur. At t = 0 the first sample represents the instant thrust is applied. Idle displays show zero. Readouts round for presentation only. Ratios very close to 1 can display as 1.000 even when unrounded forces differ.

For each dt = 1/120 s, update h by v dt + a dt²/2 using the previous v, then add a dt to v. This is exact for constant acceleration apart from floating point roundoff. A configurable rate must be a multiple of 10 from 10 to 1200 Hz. Each advance consumes at most 240 steps and carries excess forward. Pause retains fractional time. Completion at 10 s bounds telemetry to 101 points sampled at 10 Hz, including time zero. Abort preserves the endpoint even between samples. Invalid time or nonfinite results halt integration.

Check h = at²/2 and v = at within absolute error 0.000001 in SI units. For 20,000 kg and 300,000 N, W = 196,200 N, T/W ≈ 1.529, a = 5.19 m/s². At 10 s expect 259.5 m and 51.9 m/s. Both 150,000 N and 196,200 N give zero displacement.

This short near-surface exercise ignores drag, changing gravity, mass loss, shutdown and lateral motion. Extreme inputs can exceed its physical validity. The 3D view places the vehicle at the simulated altitude with 1 scene unit per metre, and a virtual ruler marks every 10 m up to 700 m. Between physics steps it blends the previous and current altitude, so the drawing trails the newest state by at most one step. Telemetry never uses the blended value. The 2D schematic compresses altitude and stays still in reduced-motion mode. Use numeric outputs for comparisons. These are simulated values.

## Assembly inputs

The catalog uses fictional masses and forces. Add the body, payload, tank including load, structural frame and engine masses once each. Use the engine's listed thrust. The default stack weighs 196,200 N from (1,800 + 1,200 + 11,000 + 2,000 + 4,000) kg × 9.81 m/s². The Lite frame accepts compact modules only, while the Vector and Halo frames accept both classes. This is a fictional compatibility rule. Research points are a career currency. Character perks change prices and prediction tolerance, never a force, mass or result. Geometry, materials and camera position have no effect on the calculation.

## Engine variation and test firings

Contract flights replace the label thrust T with a real thrust T(1 + u), where u is uniform between −0.03 and 0.03. It is drawn from the career seed, contract, engine and unit number, so it never changes on reload. The flight equations are unchanged. The sandbox uses label values.

A test firing gives one thrust reading per full second. Each reading has a random error with a standard deviation of 2.5% of the real thrust. The estimate is the mean of n readings, quoted as ± 2 × 2.5% / √n of that mean, about a 95% interval. While that is no tighter than the label's ±3%, the label is shown instead. A completed flight reveals the thrust exactly.

Pump heat is a fictional index, where 100% is damage. It starts at 60% and climbs steadily. One firing in four also runs away after 3 to 15 seconds. The shutdown limit acts 0.5 s after a reading crosses it, so a loose limit can be too late. A damaged engine is replaced by a new unit with its own thrust, and the old readings are discarded. The numbers are chosen for play, not taken from a real engine.

## Career flights

Since 28 December 2026, career flights run from ignition to touchdown. The sandbox still uses the ten-second model above.

- **Mass loss.** Every engine has an exhaust speed of 2,000 m/s, so propellant flows at thrust ÷ 2,000 kg/s. Tanks hold 4,000 kg (Glacier), 6,000 kg (Aurora) or 2,800 kg (Frost) of their listed mass as propellant. The engine stops when the tank is empty, at a planned cutoff, or when the player cuts it.
- **Drag.** Drag is ½ρC_dAv², opposing motion, with ρ = 1.225 kg/m³ held constant (every flight stays below about 6 km), A = 2.16 m² for the 1.66 m body, and C_d of 0.7 for the Arc fairing and 0.3 for the Summit fairing.
- **Pad.** The pad holds the rocket until thrust beats weight, which can happen partway through a burn as the rocket gets lighter.
- **Descent.** A recovery chute with C_dA = 1,120 m² opens at the peak. The flight ends at touchdown.
- **Integration.** Fourth-order Runge–Kutta at 120 Hz on height, speed and mass. A step is split at the exact moment the engine stops.
- **Predicted peak.** h + (m ÷ 2k) ln(1 + kv² ÷ mg), where k = ½ρC_dA. This is exact for a vertical coast with quadratic drag and constant air density.

`src/game/ascent.test.ts` checks the integrator against the rocket equation with gravity loss, the drag coast formula above, parachute terminal speed √(mg ÷ k), and the liftoff time of a rocket that starts too heavy to lift.

This is still a vertical, sea-level model. It ignores wind, changing air density and gravity, thrust varying with altitude, and the chute's opening shock.
