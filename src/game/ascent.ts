import { gravity } from "./domain";
import type { Design } from "./catalog";

/** Exhaust speed of every engine, so propellant flow = thrust / 2,000 m/s. */
export const exhaust = 2000;
/** Sea-level air, held constant: every flight stays below about 6 km. */
export const air = 1.225;
/** Cross-section of the 1.66 m wide body. */
export const frontal = (Math.PI * 1.66 ** 2) / 4;
/** Propellant inside each tank's listed mass. */
export const propellant: Record<string, number> = {
  t1: 4000,
  t2: 6000,
  t3: 2800,
};
/** Drag coefficient of each fairing. */
export const shape: Record<string, number> = { b1: 0.7, b2: 0.3 };
/** The recovery chute every fairing carries. It opens at apogee. */
export const chute = { area: 800, cd: 1.4 };

/** What a full flight needs beyond mass and thrust. */
export type Profile = Readonly<{
  /** Kilograms of propellant. */
  propellant: number;
  /** Drag constant ½ρCdA in kg/m, before and after the chute opens. */
  drag: number;
  chute: number;
  /** Planned engine stop, in seconds after ignition. */
  cutoff?: number;
}>;
const constant = (cd: number, area: number) => 0.5 * air * cd * area;
export function profileOf(design: Design, cutoff?: number): Profile {
  return Object.freeze({
    propellant: propellant[design.Tank],
    drag: constant(shape[design.Body], frontal),
    chute: constant(chute.cd, chute.area),
    ...(cutoff === undefined ? {} : { cutoff }),
  });
}
/** Height still to gain while coasting up from speed v, with quadratic drag. */
export function coastGain(v: number, mass: number, drag: number) {
  if (v <= 0) return 0;
  if (drag <= 0) return (v * v) / (2 * gravity);
  return (mass / (2 * drag)) * Math.log(1 + (drag * v * v) / (mass * gravity));
}
/** Steady falling speed when drag balances weight. */
export const terminal = (mass: number, drag: number) =>
  Math.sqrt((mass * gravity) / drag);
/** Seconds of the path spent above an altitude, from samples. */
export function timeAbove(
  path: readonly { t: number; h: number }[],
  at: number,
) {
  let total = 0;
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1],
      b = path[i];
    const span = b.t - a.t;
    if (a.h >= at && b.h >= at) total += span;
    else if (a.h >= at || b.h >= at) {
      // Linear crossing between two samples.
      const part = (at - a.h) / (b.h - a.h);
      total += a.h >= at ? span * part : span * (1 - part);
    }
  }
  return total;
}
