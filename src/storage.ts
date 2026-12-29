import {
  ascentContract,
  ascentCutoffOptions,
  ascentTimeout,
  type AscentPlan,
} from "./game/ascent";
import {
  cutoffOptions,
  flightHz,
  observationContract,
  observationTimeout,
  type ObservationPlan,
} from "./game/observation";
import { assemble, catalog } from "./game/catalog";
import { hash } from "./game/random";
import { allowance, burns, limits, type Test } from "./game/stand";
import {
  backgrounds,
  contracts,
  owns,
  standing,
  store,
  type Career,
  type Report,
} from "./game/career";

const key = "ascent.career";
const version = 2;
const outcomes = ["success", "missed", "aborted"];

function check(ok: unknown): asserts ok {
  if (!ok) throw Error("Unreadable save");
}
function ids(value: unknown, known: string[]) {
  check(
    Array.isArray(value) &&
      new Set(value).size === value.length &&
      value.every((id) => known.includes(id)),
  );
  return value as string[];
}
/** Rebuilds a career from untrusted JSON, or throws. */
export function parse(text: string): Career {
  const data = JSON.parse(text);
  // Version 1 had no engine variation, so its engines matched their labels.
  const old = data?.version === 1;
  check(old || data?.version === version);
  const known = contracts.map((c) => c.id);
  check(typeof data.name === "string" && data.name && data.name.length <= 24);
  check(Object.hasOwn(backgrounds, data.background));
  assemble(data.design);
  check(Array.isArray(data.log));
  const log = data.log.map((r: Report) => {
    const { scenario } = assemble(r.design);
    const thrust = old ? scenario.thrust : r.thrust;
    check(Number.isFinite(thrust));
    check(known.includes(r.contract) && outcomes.includes(r.outcome));
    check([r.predicted, r.t, r.h, r.v, r.a, r.xp, r.rp].every(Number.isFinite));
    if (r.observation !== undefined) {
      const o = r.observation;
      check(r.contract === observationContract && o.kind === "observation");
      check(cutoffOptions.includes(o.plannedCutoff));
      check(
        o.cutoffTick === null ||
          (Number.isInteger(o.cutoffTick) &&
            o.cutoffTick > 0 &&
            o.cutoffTick <= o.plannedCutoff * flightHz),
      );
      check(
        [o.apogee, o.peakLoad, o.observed].every(
          (v) => Number.isFinite(v) && v >= 0,
        ),
      );
      check(o.observed <= r.t && r.t <= observationTimeout);
      check(["landed", "grounded", "timeout", "aborted"].includes(o.end));
    }
    if (r.ascent !== undefined) {
      const a = r.ascent;
      check(r.contract === ascentContract && a.kind === "ascent");
      check(ascentCutoffOptions.includes(a.plannedCutoff));
      check(
        a.cutoffTick === null ||
          (Number.isInteger(a.cutoffTick) &&
            a.cutoffTick > 0 &&
            (a.plannedCutoff === null ||
              a.cutoffTick <= a.plannedCutoff * flightHz)),
      );
      check(
        a.burnoutTick === null ||
          (Number.isInteger(a.burnoutTick) &&
            a.burnoutTick > 0 &&
            a.burnoutTick <= ascentTimeout * flightHz),
      );
      check(
        [a.apogee, a.peakSpeed, a.peakDrag, a.fuelLeft].every(
          (v) => Number.isFinite(v) && v >= 0,
        ),
      );
      check(r.t >= 0 && r.t <= ascentTimeout);
      check(["landed", "grounded", "timeout", "aborted"].includes(a.end));
    }
    return { ...r, thrust, accurate: r.accurate === true };
  });
  const seed = old ? hash(data.name) : data.seed;
  check(Number.isSafeInteger(seed) && seed >= 0);
  const tests: Test[] = old ? [] : data.tests;
  check(Array.isArray(tests));
  for (const x of tests) {
    check(
      known.includes(x.contract) &&
        catalog.Engine.some((e) => e.id === x.engine),
    );
    check(burns.includes(x.burn) && Number.isInteger(x.limit));
    check(x.limit >= limits.min && x.limit <= limits.max);
    check(tests.filter((y) => y.contract === x.contract).length <= allowance);
  }
  const career: Career = {
    name: data.name,
    background: data.background,
    seed,
    tests: tests.map(({ contract, engine, burn, limit }) => ({
      contract,
      engine,
      burn,
      limit,
    })),
    design: data.design,
    bought: ids(data.bought, Object.keys(store)),
    completed: ids(data.completed, known),
    bonuses: ids(data.bonuses, known),
    log,
  };
  check(career.completed.every((id, i) => id === known[i]));
  check(standing(career).rp >= 0);
  check(Object.values(career.design).every((id) => owns(career, id)));
  return career;
}
export function load(): { career: Career | null; notice: string } {
  try {
    const text = localStorage.getItem(key);
    if (!text) return { career: null, notice: "" };
    try {
      return { career: parse(text), notice: "" };
    } catch {
      localStorage.setItem(key + ".damaged", text);
      return {
        career: null,
        notice:
          "Your saved career couldn't be read. A copy was kept in this browser, and you can start a new one.",
      };
    }
  } catch {
    return { career: null, notice: unsaved };
  }
}
const unsaved =
  "This browser is blocking storage, so progress will be lost when you leave.";
/** Returns a notice when the save failed. */
export function save(career: Career | null) {
  try {
    if (career)
      localStorage.setItem(key, JSON.stringify({ version, ...career }));
    else localStorage.removeItem(key);
    return "";
  } catch {
    return unsaved;
  }
}

const flightKey = "ascent.flight";
/** A flight cut short by the phone closing the app. */
export type Unfinished = {
  contract: string;
  call: number;
  t: number;
  mass: number;
  thrust: number;
  observation?: ObservationPlan & { tick: number };
  ascent?: AscentPlan & { tick: number };
};
export function saveFlight(flight: Unfinished | null) {
  try {
    if (flight) localStorage.setItem(flightKey, JSON.stringify(flight));
    else localStorage.removeItem(flightKey);
  } catch {
    // The flight just can't be resumed.
  }
}
export function loadFlight(): Unfinished | null {
  try {
    const x = JSON.parse(localStorage.getItem(flightKey) ?? "null");
    check([x.call, x.t, x.mass, x.thrust].every(Number.isFinite));
    check(typeof x.contract === "string" && x.call >= 0);
    if (x.observation !== undefined) {
      const o = x.observation;
      check(
        x.contract === observationContract &&
          cutoffOptions.includes(o.plannedCutoff),
      );
      check(
        Number.isInteger(o.tick) &&
          o.tick >= 0 &&
          o.tick < observationTimeout * flightHz,
      );
      check(Math.abs(o.tick / flightHz - x.t) < 1e-8);
      check(
        o.manualTick === undefined ||
          (Number.isInteger(o.manualTick) &&
            o.manualTick > 0 &&
            o.manualTick <= o.tick + 1 &&
            o.manualTick < o.plannedCutoff * flightHz),
      );
    } else if (x.ascent !== undefined) {
      const a = x.ascent;
      check(
        x.contract === ascentContract &&
          ascentCutoffOptions.includes(a.plannedCutoff),
      );
      check(
        Number.isInteger(a.tick) &&
          a.tick >= 0 &&
          a.tick < ascentTimeout * flightHz,
      );
      check(Math.abs(a.tick / flightHz - x.t) < 1e-8);
      check(
        a.manualTick === undefined ||
          (Number.isInteger(a.manualTick) &&
            a.manualTick > 0 &&
            a.manualTick <= a.tick + 1 &&
            (a.plannedCutoff === null ||
              a.manualTick < a.plannedCutoff * flightHz)),
      );
    } else check(x.t >= 0 && x.t < 10);
    return x;
  } catch {
    return null;
  }
}
