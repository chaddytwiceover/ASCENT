# Ideal vertical motion

Source for constants, benchmarks and scope is the ASCENT v1.0 blueprint §6. For the underlying equations see OpenStax University Physics Volume 1, §§3.4 and 5.3 (constant acceleration and Newton's second law).

Up is positive. Time t is in seconds, height h in metres above the pad, velocity v in m/s and acceleration a in m/s². Start at rest at h = 0. Mass m in kg and upward thrust T in newtons stay constant. Weight W = mg uses g = 9.81 m/s². T/W is dimensionless. Input limits of 1–10,000,000 kg and 0–100,000,000 N are software guardrails.

At T ≤ W the pad supplies W − T, so net acceleration is zero. Otherwise a = (T − W)/m. With fixed forces and zero initial speed, descent cannot occur. At t = 0 the first sample represents the instant thrust is applied. Idle displays show zero. Readouts round for presentation only. Ratios very close to 1 can display as 1.000 even when unrounded forces differ.

For each dt = 1/120 s, update h by v dt + a dt²/2 using the previous v, then add a dt to v. This is exact for constant acceleration apart from floating point roundoff. A configurable rate must be a multiple of 10 from 10 to 1200 Hz. Each advance consumes at most 240 steps and carries excess forward. Pause retains fractional time. Completion at 10 s bounds telemetry to 101 points sampled at 10 Hz, including time zero. Abort preserves the endpoint even between samples. Invalid time or nonfinite results halt integration.

Check h = at²/2 and v = at within absolute error 0.000001 in SI units. For 20,000 kg and 300,000 N, W = 196,200 N, T/W ≈ 1.529, a = 5.19 m/s². At 10 s expect 259.5 m and 51.9 m/s. Both 150,000 N and 196,200 N give zero displacement.

This short near-surface exercise ignores drag, changing gravity, mass loss, shutdown and lateral motion. Extreme inputs can exceed its physical validity. The 3D view places the vehicle at the simulated altitude with 1 scene unit per metre, and a virtual ruler marks every 10 m up to 700 m. Between physics steps it blends the previous and current altitude, so the drawing trails the newest state by at most one step. Telemetry never uses the blended value. The 2D schematic compresses altitude and stays still in reduced-motion mode. Use numeric outputs for comparisons. These are simulated values.

## Assembly inputs

The catalog uses fictional masses and forces. Add the body, payload, tank including load, structural frame and engine masses once each. Use the engine's listed thrust. The default stack weighs 196,200 N from (1,800 + 1,200 + 11,000 + 2,000 + 4,000) kg × 9.81 m/s². The Lite frame accepts compact modules only, while the Vector and Halo frames accept both classes. This is a fictional compatibility rule. Research points are a career currency. Character perks change prices and prediction tolerance, never a force, mass or result. Geometry, materials and camera position have no effect on the calculation.
