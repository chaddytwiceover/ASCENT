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
const version = 3;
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
  // Versions 1 and 2 flew ten-second burns with no cutoff.
  check(old || data?.version === 2 || data?.version === version);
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
    const burn = r.burn ?? r.t;
    check(
      [r.predicted, r.t, r.h, r.v, r.a, burn, r.xp, r.rp].every(
        Number.isFinite,
      ),
    );
    check(r.cutoff === undefined || Number.isFinite(r.cutoff));
    check(r.above === undefined || Number.isFinite(r.above));
    const report: Report = {
      contract: r.contract,
      design: r.design,
      thrust,
      ...(r.cutoff === undefined ? {} : { cutoff: r.cutoff }),
      manual: r.manual === true,
      outcome: r.outcome,
      predicted: r.predicted,
      t: r.t,
      h: r.h,
      v: r.v,
      a: r.a,
      burn,
      ...(r.above === undefined ? {} : { above: r.above }),
      accurate: r.accurate === true,
      xp: r.xp,
      rp: r.rp,
    };
    return report;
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
    completed: known.filter((id) => ids(data.completed, known).includes(id)),
    bonuses: ids(data.bonuses, known),
    log,
  };
  // Contracts added since a save was made stay open to play, so completed
  // contracts need not run in story order.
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
  /** When the engine stops or stopped, planned or by hand. */
  cutoff?: number;
  manual?: boolean;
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
    check(x.t >= 0 && x.t < 1800);
    check(
      x.cutoff === undefined || (Number.isFinite(x.cutoff) && x.cutoff >= 0),
    );
    return x;
  } catch {
    return null;
  }
}
