import { coastGain, exhaust, type Profile } from "./ascent";
import {
  forces,
  gravity,
  sample,
  validate,
  type Scenario,
  type Snapshot,
} from "./domain";
type Status = "Ready" | "Running" | "Paused" | "Complete" | "Aborted" | "Fault";
export class Flight {
  private ticks = 0;
  private debt = 0;
  private state: Status = "Ready";
  private points: Snapshot[] = [];
  private current: Snapshot;
  private previous: Snapshot;
  /** Full flights only: mass, propellant left and engine state. */
  private mass = 0;
  private fuel = 0;
  private stopAt = Infinity;
  private engine = false;
  private lifted = false;
  private open = false;
  private top = 0;
  private fastest = 0;
  private hardest = 0;
  private stop?: Snapshot;
  get status() {
    return this.state;
  }
  get snapshot() {
    return this.current;
  }
  get history(): readonly Snapshot[] {
    return this.points;
  }
  get lag() {
    return this.debt >= 1;
  }
  /** Altitude for drawing only: blends the last two steps by the unspent time. */
  get renderHeight() {
    if (this.state !== "Running" && this.state !== "Paused")
      return this.current.h;
    const { h } = this.previous;
    return h + (this.current.h - h) * Math.min(1, this.debt);
  }
  /** Whether the engine is burning, which is what the flame shows. */
  get burning() {
    if (this.state === "Aborted" || this.state === "Fault") return false;
    return this.profile ? this.engine : this.scenario.thrust > 0;
  }
  /** Full flights: the recovery chute is open. */
  get chute() {
    return this.open;
  }
  /** Full flights: fraction of propellant left. */
  get propellant() {
    return this.profile?.propellant ? this.fuel / this.profile.propellant : 0;
  }
  /** Highest altitude so far. */
  get peak() {
    return this.profile ? this.top : this.current.h;
  }
  get topSpeed() {
    return this.profile ? this.fastest : this.current.v;
  }
  get peakAcceleration() {
    return this.profile ? this.hardest : this.current.a;
  }
  /** When the engine is set to stop, by plan or by hand. */
  get cutoffAt() {
    return Number.isFinite(this.stopAt) ? this.stopAt : undefined;
  }
  /** Where the engine stopped, once it has. */
  get engineStop() {
    return this.stop;
  }
  /** Full flights: apogee if the engine stopped now, allowing for drag. */
  get apogee() {
    const { h, v } = this.current;
    if (!this.profile) return h;
    return Math.max(this.top, h + coastGain(v, this.mass, this.profile.drag));
  }
  constructor(
    readonly scenario: Scenario,
    private readonly hz = 120,
    readonly profile?: Profile,
  ) {
    validate(scenario.mass, scenario.thrust);
    if (!Number.isInteger(hz) || hz < 10 || hz > 1200 || hz % 10)
      throw Error("Use a multiple of 10 Hz from 10 to 1200.");
    if (profile) {
      this.mass = scenario.mass;
      this.fuel = profile.propellant;
      this.stopAt = profile.cutoff ?? Infinity;
      this.engine = scenario.thrust > 0 && this.fuel > 0 && this.stopAt > 0;
      this.current = this.previous = sample(
        0,
        0,
        0,
        this.rates(0, 0, this.mass).a,
      );
    } else this.current = this.previous = sample(0, 0, 0, forces(scenario).a);
    this.points.push(this.current);
  }
  /** Engine stops at the next step. Returns false when it already has. */
  cut() {
    if (!this.profile || !this.engine) return false;
    this.stopAt = this.current.t;
    return true;
  }
  /** Runs a full flight to the end at once, for skipping the descent. */
  finish() {
    while (this.state === "Running" || this.state === "Paused") {
      this.state = "Running";
      this.advance(1e9 / this.hz);
    }
  }
  /** Acceleration and mass flow for a full flight at height h and speed v. */
  private rates(h: number, v: number, mass: number) {
    const { thrust } = this.scenario;
    const p = this.profile!;
    const burn = this.engine ? thrust : 0;
    const drag = this.open ? p.chute : p.drag;
    let a = burn / mass - gravity - (Math.sign(v) * drag * v * v) / mass;
    // The pad holds the rocket up until thrust beats weight.
    if (h <= 0 && v <= 0 && a < 0) a = 0;
    return { a, flow: this.engine ? thrust / exhaust : 0 };
  }
  /** One RK4 step of length dt, which never crosses an engine change. */
  private integrate(dt: number) {
    const { h, v } = this.current,
      m = this.mass;
    const f = (hh: number, vv: number, mm: number) => {
      const { a, flow } = this.rates(hh, vv, mm);
      return [vv, a, -flow];
    };
    const k1 = f(h, v, m);
    const k2 = f(
      h + (k1[0] * dt) / 2,
      v + (k1[1] * dt) / 2,
      m + (k1[2] * dt) / 2,
    );
    const k3 = f(
      h + (k2[0] * dt) / 2,
      v + (k2[1] * dt) / 2,
      m + (k2[2] * dt) / 2,
    );
    const k4 = f(h + k3[0] * dt, v + k3[1] * dt, m + k3[2] * dt);
    const mix = (i: number) =>
      ((k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]) * dt) / 6;
    return { h: h + mix(0), v: v + mix(1), m: m + mix(2) };
  }
  /** Advances a full flight by one tick. Returns true when it has ended. */
  private tickFull() {
    const dt = 1 / this.hz;
    const t0 = this.current.t;
    let left = dt;
    let state: { h: number; v: number; m: number } = {
      h: this.current.h,
      v: this.current.v,
      m: this.mass,
    };
    while (left > 1e-12) {
      // Split the tick where the engine stops, so the stop is exact.
      let span = left;
      if (this.engine) {
        const flow = this.scenario.thrust / exhaust;
        const now = t0 + dt - left;
        // Snap to the cutoff when rounding leaves it a hair away.
        let until = Math.max(0, this.stopAt - now);
        if (Math.abs(until - left) < 1e-9) until = left;
        span = Math.min(span, this.fuel / flow, until);
      }
      if (span > 1e-12) {
        const next = this.integrate(span);
        if (this.engine) this.fuel -= this.mass - next.m;
        state = next;
        this.mass = next.m;
        this.current = { ...this.current, h: next.h, v: next.v } as Snapshot;
      }
      left -= span;
      if (
        this.engine &&
        (this.fuel <= 1e-9 || t0 + dt - left >= this.stopAt - 1e-12)
      ) {
        this.engine = false;
        this.fuel = Math.max(0, this.fuel);
        const at = t0 + dt - left;
        const planned = Math.abs(at - this.stopAt) < 1e-9 || at > this.stopAt;
        this.stop = sample(
          planned ? Math.max(this.stopAt, t0) : at,
          Math.max(0, state.h),
          state.v,
          0,
        );
      }
    }
    let h = state.h;
    const v = state.v;
    const t = ++this.ticks / this.hz;
    if (h > 0.01) this.lifted = true;
    let ended = false;
    if (this.lifted && h <= 0) {
      h = 0;
      ended = true;
    } else if (!this.lifted && !this.engine) ended = true;
    h = Math.max(0, h);
    if (this.lifted && !this.open && v <= 0) this.open = true;
    const a = this.rates(h, v, this.mass).a;
    if (this.engine || this.stop?.t === t)
      this.hardest = Math.max(this.hardest, a);
    this.top = Math.max(this.top, h);
    this.fastest = Math.max(this.fastest, Math.abs(v));
    this.current = sample(t, h, v, ended && h === 0 && this.lifted ? 0 : a);
    if (ended) this.landing = v;
    return ended || t >= 1800;
  }
  /** Full flights: speed at touchdown, negative going down. */
  landing = 0;
  reset() {
    this.ticks = this.debt = 0;
    this.state = "Ready";
    this.current = this.previous = this.points[0];
    this.points = [this.current];
  }
  start() {
    if (this.state === "Ready" || this.state === "Paused")
      this.state = "Running";
  }
  pause() {
    if (this.state === "Running") this.state = "Paused";
  }
  abort() {
    if (this.state === "Running" || this.state === "Paused") {
      this.state = "Aborted";
      if (this.points.at(-1) !== this.current) this.points.push(this.current);
    }
  }
  advance(seconds: number, speed = 1) {
    if (this.state !== "Running") return;
    const due = this.debt + seconds * speed * this.hz;
    if (!Number.isFinite(due) || seconds < 0 || speed <= 0) {
      this.state = "Fault";
      return;
    }
    this.debt = due;
    const count = Math.min(240, Math.floor(due + 1e-9));
    for (let i = 0; i < count; i++) {
      const { h, v, a } = this.current,
        dt = 1 / this.hz;
      this.previous = this.current;
      if (this.profile) {
        let done;
        try {
          done = this.tickFull();
        } catch {
          this.state = "Fault";
          return;
        }
        this.debt = Math.max(0, this.debt - 1);
        if (this.ticks % (this.hz / 10) === 0 || done)
          this.points.push(this.current);
        if (done) {
          this.state = "Complete";
          this.debt = 0;
          break;
        }
        continue;
      }
      try {
        this.current = sample(
          ++this.ticks * dt,
          h + v * dt + (a * dt * dt) / 2,
          v + a * dt,
          a,
        );
      } catch {
        this.state = "Fault";
        return;
      }
      this.debt = Math.max(0, this.debt - 1);
      if (this.ticks % (this.hz / 10) === 0) this.points.push(this.current);
      if (this.ticks === 10 * this.hz) {
        this.state = "Complete";
        this.debt = 0;
        break;
      }
    }
  }
}
/** Rebuilds an interrupted flight, paused at the moment it was left. */
export function restoreFlight(
  scenario: Scenario,
  seconds: number,
  profile?: Profile,
) {
  const flight = new Flight(scenario, 120, profile);
  flight.start();
  flight.advance(seconds);
  while (flight.lag) flight.advance(0);
  flight.pause();
  return flight;
}
