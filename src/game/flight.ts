import {
  ascentCutoffOptions,
  ascentTelemetry,
  initialAscentState,
  resolveCutoffTick,
  stepAscent,
  type AscentPlan,
  type AscentReport,
  type AscentState,
  type AscentTelemetry,
  type AscentVehicle,
} from "./ascent";
import {
  cutoffOptions,
  flightHz,
  observationTrajectory,
  type ObservationPlan,
  type ObservationReport,
} from "./observation";
import {
  forces,
  sample,
  validate,
  type Scenario,
  type Snapshot,
} from "./domain";
type Status = "Ready" | "Running" | "Paused" | "Complete" | "Aborted" | "Fault";
export type AscentConfig = {
  vehicle: AscentVehicle;
  plan: AscentPlan;
};
export class Flight {
  private ticks = 0;
  private manualTick: number | undefined;
  private trajectory?: ReturnType<typeof observationTrajectory>;
  private cutoffTick?: number;
  private readonly ascentVehicle?: AscentVehicle;
  private readonly ascentPlannedCutoff?: number | null;
  private ascentManualTick: number | undefined;
  private ascentCutoffTick: number | null = null;
  private ascentState?: AscentState;

  get tick() {
    return this.ticks;
  }
  get observationPlan(): ObservationPlan | undefined {
    return this.plannedCutoff === undefined
      ? undefined
      : {
          plannedCutoff: this.plannedCutoff,
          ...(this.manualTick === undefined
            ? {}
            : { manualTick: this.manualTick }),
        };
  }
  get observation(): ObservationReport | undefined {
    if (!this.trajectory || this.plannedCutoff === undefined) return;
    return {
      kind: "observation",
      plannedCutoff: this.plannedCutoff,
      cutoffTick: this.ticks >= this.cutoffTick! ? this.cutoffTick! : null,
      ...this.trajectory.metrics(this.current.t),
      end: this.state === "Complete" ? this.trajectory.end : "aborted",
    };
  }
  get ascentPlan(): AscentPlan | undefined {
    return this.ascentVehicle === undefined
      ? undefined
      : {
          plannedCutoff: this.ascentPlannedCutoff ?? null,
          ...(this.ascentManualTick === undefined
            ? {}
            : { manualTick: this.ascentManualTick }),
        };
  }
  get ascent(): AscentReport | undefined {
    if (!this.ascentState || !this.ascentVehicle) return;
    return {
      kind: "ascent",
      plannedCutoff: this.ascentPlannedCutoff ?? null,
      cutoffTick: this.ascentState.cutoffTick,
      burnoutTick: this.ascentState.burnoutTick,
      apogee: this.ascentState.apogee,
      peakSpeed: this.ascentState.peakSpeed,
      peakDrag: this.ascentState.peakDrag,
      fuelLeft: this.ascentState.fuel,
      end:
        this.state === "Complete"
          ? (this.ascentState.end ?? "timeout")
          : "aborted",
    };
  }
  get ascentTelemetry(): AscentTelemetry | undefined {
    if (!this.ascentState || !this.ascentVehicle) return;
    return ascentTelemetry(
      this.ascentState,
      this.ascentVehicle,
      this.ascentCutoffTick,
      this.ticks,
    );
  }
  get currentThrust() {
    if (this.state === "Aborted" || this.state === "Fault") return 0;
    if (this.ascentState) {
      if (this.state === "Complete" || this.ascentState.fuel <= 0) return 0;
      if (
        this.ascentCutoffTick !== null &&
        this.ticks >= this.ascentCutoffTick
      )
        return 0;
      return this.scenario.thrust;
    }
    if (
      this.cutoffTick !== undefined &&
      (this.ticks >= this.cutoffTick || this.state === "Complete")
    )
      return 0;
    return this.scenario.thrust;
  }
  get canCutoff() {
    if (this.ascentState) {
      return (
        this.state === "Running" &&
        this.ascentManualTick === undefined &&
        this.ascentState.fuel > 0 &&
        (this.ascentCutoffTick === null ||
          this.ticks + 1 < this.ascentCutoffTick)
      );
    }
    return (
      this.cutoffTick !== undefined &&
      this.state === "Running" &&
      this.manualTick === undefined &&
      this.ticks + 1 < this.cutoffTick
    );
  }
  cutoff() {
    if (!this.canCutoff) return;
    if (this.ascentState) {
      this.ascentManualTick = this.ticks + 1;
      this.ascentCutoffTick = this.ascentManualTick;
      return;
    }
    this.manualTick = this.ticks + 1;
    this.configureObservation();
  }
  private readonly plannedCutoff?: number;
  private configureObservation() {
    if (this.plannedCutoff === undefined) return;
    this.cutoffTick =
      this.manualTick ?? Math.round(this.plannedCutoff * this.hz);
    this.trajectory = observationTrajectory(
      this.scenario,
      this.cutoffTick / this.hz,
    );
  }
  private debt = 0;
  private state: Status = "Ready";
  private points: Snapshot[] = [];
  private current: Snapshot;
  private previous: Snapshot;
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
  constructor(
    readonly scenario: Scenario,
    private readonly hz = flightHz,
    observation?: ObservationPlan,
    ascent?: AscentConfig,
  ) {
    validate(scenario.mass, scenario.thrust);
    if (!Number.isInteger(hz) || hz < 10 || hz > 1200 || hz % 10)
      throw Error("Use a multiple of 10 Hz from 10 to 1200.");
    if (observation && ascent)
      throw Error("Cannot combine observation and ascent profiles");
    if (observation) {
      if (hz !== flightHz || !cutoffOptions.includes(observation.plannedCutoff))
        throw Error("Invalid observation cutoff plan");
      this.plannedCutoff = observation.plannedCutoff;
      this.manualTick = observation.manualTick;
      this.configureObservation();
    }
    if (ascent) {
      if (
        hz !== flightHz ||
        !ascentCutoffOptions.includes(ascent.plan.plannedCutoff)
      )
        throw Error("Invalid ascent cutoff plan");
      this.ascentVehicle = ascent.vehicle;
      this.ascentPlannedCutoff = ascent.plan.plannedCutoff;
      this.ascentManualTick = ascent.plan.manualTick;
      this.ascentCutoffTick = resolveCutoffTick(ascent.plan, hz);
      this.ascentState = initialAscentState(ascent.vehicle);
    }
    this.current = this.previous = sample(0, 0, 0, forces(scenario).a);
    this.points.push(this.current);
  }
  reset() {
    this.ticks = this.debt = 0;
    this.manualTick = undefined;
    this.configureObservation();
    if (this.ascentVehicle) {
      this.ascentManualTick = undefined;
      this.ascentCutoffTick = resolveCutoffTick(
        { plannedCutoff: this.ascentPlannedCutoff ?? null },
        this.hz,
      );
      this.ascentState = initialAscentState(this.ascentVehicle);
    }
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
      try {
        if (this.ascentState && this.ascentVehicle) {
          const stepped = stepAscent(
            this.ascentState,
            this.ascentVehicle,
            ++this.ticks,
            this.hz,
            this.ascentCutoffTick,
          );
          this.ascentState = stepped.state;
          this.current = stepped.snapshot;
        } else {
          const time = ++this.ticks * dt;
          this.current =
            this.trajectory?.reading(time) ??
            sample(time, h + v * dt + (a * dt * dt) / 2, v + a * dt, a);
        }
      } catch {
        this.state = "Fault";
        return;
      }
      this.debt = Math.max(0, this.debt - 1);
      if (this.ticks % (this.hz / 10) === 0) this.points.push(this.current);
      const done = this.ascentState
        ? this.ascentState.end !== null
        : this.ticks / this.hz >= (this.trajectory?.endTime ?? 10);
      if (done) {
        if (this.points.at(-1) !== this.current) this.points.push(this.current);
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
  observation?: ObservationPlan,
  ascent?: AscentConfig,
) {
  const flight = new Flight(scenario, flightHz, observation, ascent);
  flight.start();
  flight.advance(seconds);
  while (flight.lag) flight.advance(0);
  flight.pause();
  return flight;
}
