import { gravity, sample, type Snapshot } from "./domain";
import { flightHz } from "./observation";

export const ascentContract = "sprint";
export const ascentMinApogee = 900;
export const ascentMinSpeed = 100;
export const ascentWindow = 36;
export const ascentTimeout = 60;
export const defaultAscentCutoff = 8;
export const airDensity = 1.225;

/** Planned cutoff in seconds (4.0–12.0 s in 0.5 s steps), or null for tank burnout. */
export const ascentCutoffOptions: readonly (number | null)[] = [
  ...Array.from({ length: 17 }, (_, i) => 4 + i / 2),
  null,
];

export type AscentVehicle = Readonly<{
  mass: number;
  thrust: number;
  propellant: number;
  burnRate: number;
  dragArea: number;
}>;

export type AscentPlan = {
  plannedCutoff: number | null;
  manualTick?: number;
};

export type AscentReport = {
  kind: "ascent";
  plannedCutoff: number | null;
  cutoffTick: number | null;
  burnoutTick: number | null;
  apogee: number;
  peakSpeed: number;
  peakDrag: number;
  fuelLeft: number;
  end: "landed" | "grounded" | "timeout" | "aborted";
};

export type AscentTelemetry = {
  mass: number;
  fuel: number;
  propellant: number;
  drag: number;
  predictedApogee: number;
  phase: "powered" | "burnout" | "coasting" | "landed";
};

export type AscentState = {
  t: number;
  h: number;
  v: number;
  a: number;
  fuel: number;
  lifted: boolean;
  apogee: number;
  peakTime: number;
  peakSpeed: number;
  peakDrag: number;
  burnoutTick: number | null;
  cutoffTick: number | null;
  end: "landed" | "grounded" | "timeout" | null;
};

export function dragForce(v: number, dragArea: number) {
  return 0.5 * airDensity * dragArea * v * Math.abs(v);
}

/**
 * Exact analytical apogee if thrust cuts immediately at (h, v, mass)
 * under constant gravity and quadratic aerodynamic drag.
 */
export function coastApogee(
  h: number,
  v: number,
  mass: number,
  dragArea: number,
) {
  if (v <= 0) return h;
  const kd = 0.5 * airDensity * dragArea;
  if (kd <= 0) return h + (v * v) / (2 * gravity);
  return h + (mass / (2 * kd)) * Math.log(1 + (kd * v * v) / (mass * gravity));
}

export function ascentPass(report: AscentReport, duration: number) {
  return (
    report.end === "landed" &&
    report.apogee >= ascentMinApogee &&
    report.peakSpeed >= ascentMinSpeed &&
    duration <= ascentWindow
  );
}

export function initialAscentState(vehicle: AscentVehicle): AscentState {
  const a = Math.max(0, vehicle.thrust / vehicle.mass - gravity);
  return {
    t: 0,
    h: 0,
    v: 0,
    a,
    fuel: vehicle.propellant,
    lifted: false,
    apogee: 0,
    peakTime: 0,
    peakSpeed: 0,
    peakDrag: 0,
    burnoutTick: null,
    cutoffTick: null,
    end: null,
  };
}

function rk4Substep(
  h: number,
  v: number,
  m: number,
  dm: number,
  thrust: number,
  kd: number,
  dt: number,
) {
  const acc = (vel: number, mass: number) =>
    (thrust - kd * vel * Math.abs(vel)) / mass - gravity;
  const mMid = m - dm / 2;
  const mEnd = m - dm;
  const k1v = acc(v, m);
  const k1h = v;
  const k2v = acc(v + 0.5 * dt * k1v, mMid);
  const k2h = v + 0.5 * dt * k1v;
  const k3v = acc(v + 0.5 * dt * k2v, mMid);
  const k3h = v + 0.5 * dt * k2v;
  const k4v = acc(v + dt * k3v, mEnd);
  const k4h = v + dt * k3v;
  return {
    h: h + (dt / 6) * (k1h + 2 * k2h + 2 * k3h + k4h),
    v: v + (dt / 6) * (k1v + 2 * k2v + 2 * k3v + k4v),
  };
}

/**
 * Advances the ascent physics by one fixed tick (dt = 1 / hz).
 * Handles variable mass, exact sub-step propellant burnout, quadratic drag,
 * pad contact, apogee tracking, and landing interpolation.
 */
export function stepAscent(
  state: AscentState,
  vehicle: AscentVehicle,
  tick: number,
  hz: number,
  cutoffTick: number | null,
): { state: AscentState; snapshot: Snapshot } {
  const dt = 1 / hz;
  const dry = vehicle.mass - vehicle.propellant;
  const kd = 0.5 * airDensity * vehicle.dragArea;
  const prevTick = tick - 1;
  const commandOff = cutoffTick !== null && prevTick >= cutoffTick;
  const burning = !commandOff && state.fuel > 0;

  let h = state.h;
  let v = state.v;
  let fuel = state.fuel;
  let lifted = state.lifted;
  let apogee = state.apogee;
  let peakTime = state.peakTime;
  let peakSpeed = state.peakSpeed;
  let peakDrag = state.peakDrag;
  let burnoutTick = state.burnoutTick;
  let recordedCutoff = state.cutoffTick;
  let end = state.end;
  let time = tick * dt;

  if (commandOff && recordedCutoff === null) recordedCutoff = cutoffTick;

  const mStart = dry + fuel;
  const dragStart = kd * v * Math.abs(v);
  if (Math.abs(dragStart) > peakDrag) peakDrag = Math.abs(dragStart);

  // Held on the pad: thrust cannot yet overcome current weight.
  const thrustNow = burning ? vehicle.thrust : 0;
  const netPad = thrustNow - mStart * gravity;
  if (!lifted && h === 0 && v === 0 && netPad <= 0) {
    if (burning && vehicle.burnRate > 0) {
      fuel = Math.max(0, fuel - vehicle.burnRate * dt);
      if (fuel === 0 && burnoutTick === null) burnoutTick = tick;
    }
    const stillBurning =
      fuel > 0 && (cutoffTick === null || tick < cutoffTick);
    if (!stillBurning) {
      if (cutoffTick !== null && tick >= cutoffTick && recordedCutoff === null)
        recordedCutoff = cutoffTick;
      end = "grounded";
    } else if (time >= ascentTimeout) {
      end = "timeout";
    }
    const nextMass = dry + fuel;
    const nextA = stillBurning
      ? Math.max(0, vehicle.thrust / nextMass - gravity)
      : 0;
    const next: AscentState = {
      t: time,
      h: 0,
      v: 0,
      a: nextA,
      fuel,
      lifted: false,
      apogee,
      peakTime,
      peakSpeed,
      peakDrag,
      burnoutTick,
      cutoffTick: recordedCutoff,
      end,
    };
    return { state: next, snapshot: sample(time, 0, 0, nextA) };
  }

  // Airborne (or lifting off on this tick).
  lifted = true;
  if (burning && vehicle.burnRate > 0 && fuel < vehicle.burnRate * dt) {
    // Exact sub-step split at propellant burnout.
    const dtBurn = fuel / vehicle.burnRate;
    const dtCoast = dt - dtBurn;
    const mid = rk4Substep(h, v, mStart, fuel, vehicle.thrust, kd, dtBurn);
    const after = rk4Substep(mid.h, mid.v, dry, 0, 0, kd, dtCoast);
    h = after.h;
    v = after.v;
    fuel = 0;
    if (burnoutTick === null) burnoutTick = tick;
  } else {
    const dm = burning ? Math.min(fuel, vehicle.burnRate * dt) : 0;
    const after = rk4Substep(h, v, mStart, dm, thrustNow, kd, dt);
    h = after.h;
    v = after.v;
    fuel = Math.max(0, fuel - dm);
    if (burning && fuel === 0 && burnoutTick === null) burnoutTick = tick;
  }

  if (h > apogee) {
    apogee = h;
    peakTime = time;
  }
  if (v > peakSpeed) peakSpeed = v;
  const dragEnd = Math.abs(kd * v * Math.abs(v));
  if (dragEnd > peakDrag) peakDrag = dragEnd;

  // Touchdown detection with exact linear interpolation.
  if (h <= 0 && v < 0) {
    const denom = state.h - h;
    const frac = denom > 0 ? Math.max(0, Math.min(1, state.h / denom)) : 1;
    time = state.t + frac * dt;
    h = 0;
    v = 0;
    end = "landed";
  } else if (time >= ascentTimeout) {
    end = "timeout";
  }

  const nextBurning =
    end === null && fuel > 0 && (cutoffTick === null || tick < cutoffTick);
  if (
    end === null &&
    cutoffTick !== null &&
    tick >= cutoffTick &&
    recordedCutoff === null
  ) {
    recordedCutoff = cutoffTick;
  }
  const mEnd = dry + fuel;
  const aEnd =
    end === "landed"
      ? 0
      : ((nextBurning ? vehicle.thrust : 0) - kd * v * Math.abs(v)) / mEnd -
        gravity;

  const next: AscentState = {
    t: time,
    h: Math.max(0, h),
    v,
    a: aEnd,
    fuel,
    lifted,
    apogee,
    peakTime,
    peakSpeed,
    peakDrag,
    burnoutTick,
    cutoffTick: recordedCutoff,
    end,
  };
  return {
    state: next,
    snapshot: sample(time, Math.max(0, h), v, aEnd),
  };
}

export function ascentTelemetry(
  state: AscentState,
  vehicle: AscentVehicle,
  cutoffTick: number | null,
  tick: number,
): AscentTelemetry {
  const dry = vehicle.mass - vehicle.propellant;
  const mass = dry + state.fuel;
  const drag = Math.abs(dragForce(state.v, vehicle.dragArea));
  const predictedApogee =
    state.end === "landed"
      ? state.apogee
      : Math.max(
          state.apogee,
          coastApogee(state.h, state.v, mass, vehicle.dragArea),
        );
  const cut = cutoffTick !== null && tick >= cutoffTick;
  const phase: AscentTelemetry["phase"] =
    state.end === "landed"
      ? "landed"
      : state.fuel <= 0
        ? "burnout"
        : cut
          ? "coasting"
          : "powered";
  return {
    mass,
    fuel: state.fuel,
    propellant: vehicle.propellant,
    drag,
    predictedApogee,
    phase,
  };
}

export function resolveCutoffTick(plan: AscentPlan, hz = flightHz) {
  if (plan.manualTick !== undefined) return plan.manualTick;
  if (plan.plannedCutoff === null) return null;
  return Math.round(plan.plannedCutoff * hz);
}

/** Runs a full deterministic ascent trajectory for preflight estimates and debrief charts. */
export function simulateAscent(
  vehicle: AscentVehicle,
  plan: AscentPlan,
  hz = flightHz,
) {
  const cutoffTick = resolveCutoffTick(plan, hz);
  let state = initialAscentState(vehicle);
  const points: { t: number; h: number }[] = [{ t: 0, h: 0 }];
  const stride = Math.max(1, Math.round(hz / 10));
  let tick = 0;
  while (state.end === null) {
    tick++;
    const stepped = stepAscent(state, vehicle, tick, hz, cutoffTick);
    state = stepped.state;
    if (tick % stride === 0 || state.end !== null) {
      points.push({ t: state.t, h: state.h });
    }
  }
  const endTime = state.t;
  function altitude(t: number) {
    if (t <= 0) return 0;
    if (t >= endTime) return points.at(-1)!.h;
    let lo = 0,
      hi = points.length - 1;
    while (lo + 1 < hi) {
      const mid = (lo + hi) >> 1;
      if (points[mid].t <= t) lo = mid;
      else hi = mid;
    }
    const a = points[lo],
      b = points[hi];
    const span = b.t - a.t;
    const f = span > 0 ? (t - a.t) / span : 0;
    return a.h + (b.h - a.h) * f;
  }
  const report: AscentReport = {
    kind: "ascent",
    plannedCutoff: plan.plannedCutoff,
    cutoffTick: state.cutoffTick,
    burnoutTick: state.burnoutTick,
    apogee: state.apogee,
    peakSpeed: state.peakSpeed,
    peakDrag: state.peakDrag,
    fuelLeft: state.fuel,
    end: state.end ?? "timeout",
  };
  return {
    endTime,
    peakTime: state.peakTime,
    altitude,
    report,
  };
}
