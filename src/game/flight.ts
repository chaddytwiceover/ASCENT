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
export class Flight {
  private ticks = 0;
  private manualTick: number | undefined;
  private trajectory?: ReturnType<typeof observationTrajectory>;
  private cutoffTick?: number;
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
  get currentThrust() {
    if (this.state === "Aborted" || this.state === "Fault") return 0;
    if (
      this.cutoffTick !== undefined &&
      (this.ticks >= this.cutoffTick || this.state === "Complete")
    )
      return 0;
    return this.scenario.thrust;
  }
  get canCutoff() {
    return (
      this.cutoffTick !== undefined &&
      this.state === "Running" &&
      this.manualTick === undefined &&
      this.ticks + 1 < this.cutoffTick
    );
  }
  cutoff() {
    if (!this.canCutoff) return;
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
  ) {
    validate(scenario.mass, scenario.thrust);
    if (!Number.isInteger(hz) || hz < 10 || hz > 1200 || hz % 10)
      throw Error("Use a multiple of 10 Hz from 10 to 1200.");
    if (observation) {
      if (hz !== flightHz || !cutoffOptions.includes(observation.plannedCutoff))
        throw Error("Invalid observation cutoff plan");
      this.plannedCutoff = observation.plannedCutoff;
      this.manualTick = observation.manualTick;
      this.configureObservation();
    }
    this.current = this.previous = sample(0, 0, 0, forces(scenario).a);
    this.points.push(this.current);
  }
  reset() {
    this.ticks = this.debt = 0;
    this.manualTick = undefined;
    this.configureObservation();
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
        const time = ++this.ticks * dt;
        this.current =
          this.trajectory?.reading(time) ??
          sample(time, h + v * dt + (a * dt * dt) / 2, v + a * dt, a);
      } catch {
        this.state = "Fault";
        return;
      }
      this.debt = Math.max(0, this.debt - 1);
      if (this.ticks % (this.hz / 10) === 0) this.points.push(this.current);
      const endTime = this.trajectory?.endTime ?? 10;
      if (this.ticks / this.hz >= endTime) {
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
) {
  const flight = new Flight(scenario, flightHz, observation);
  flight.start();
  flight.advance(seconds);
  while (flight.lag) flight.advance(0);
  flight.pause();
  return flight;
}
