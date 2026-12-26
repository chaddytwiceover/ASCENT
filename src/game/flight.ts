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
  private debt = 0;
  private state: Status = "Ready";
  private points: Snapshot[] = [];
  private current: Snapshot;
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
  constructor(
    readonly scenario: Scenario,
    private readonly hz = 120,
  ) {
    validate(scenario.mass, scenario.thrust);
    if (!Number.isInteger(hz) || hz < 10 || hz > 1200 || hz % 10)
      throw Error("Use a multiple of 10 Hz from 10 to 1200.");
    this.current = sample(0, 0, 0, forces(scenario).a);
    this.points.push(this.current);
  }
  reset() {
    this.ticks = this.debt = 0;
    this.state = "Ready";
    this.current = this.points[0];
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
