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

## Gentle Hands observation flight

This contract uses the same constant-mass vertical model with a planned or commanded end to the powered phase. After cutoff, height follows the ballistic arc under constant gravity. The run ends on contact with the ground, with no model of landing impact. The flight clock advances at 120 Hz. The game measures apogee and time at or above 60 m using the analytical arc and threshold crossings, independently of the 10 Hz telemetry display.

The imager's load is proper acceleration in this model. During the powered phase it is thrust divided by mass. During ballistic free fall it is zero even though signed vertical acceleration is −9.81 m/s². The observation window requires at least 4 seconds at or above 60 m and a maximum imager load of 12.4 m/s². Load from ground support, landing, vibration and drag is outside the model. Estimates before flight use the selected cutoff and the available thrust estimate.

## Sprint variable-mass ascent and aerodynamic drag

Sprint introduces propellant burn, quadratic aerodynamic drag, engine cutoff or burnout, and descent back to the pad. Each tank's wet mass splits into dry mass and burnable propellant (Glacier 7,000 kg, Aurora 11,000 kg, Frost 4,500 kg). While the engine is lit, propellant decreases at a constant mass flow rate proportional to label thrust (200, 400 and 600 kg/s for Pulse 150, 300 and 450, corresponding to an effective exhaust velocity of 750 m/s). As mass drops, acceleration rises until either the planned or commanded cutoff is reached or the tank runs dry.

Air drag opposes motion with $F_d = \frac{1}{2}\rho C_d A \, v|v|$ using sea-level density $\rho = 1.225\text{ kg/m}^3$. The Arc fairing has $C_d A = 2.0\text{ m}^2$ while the taller, streamlined Summit fairing has $C_d A = 0.75\text{ m}^2$. Motion is integrated at 120 Hz using fourth-order Runge-Kutta with exact sub-step burnout handling and linear touchdown interpolation. During flight, "Apogee if cut" uses the exact closed-form drag-coast integral $h + \frac{m}{2 k_d}\ln(1 + k_d v^2 / m g)$. Sprint requires an apogee of at least 900 m, peak speed of at least 100 m/s, and touchdown within the 36 s weather window.
