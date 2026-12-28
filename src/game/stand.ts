import { catalog } from "./catalog";
import { normal, random } from "./random";

/** An engine's real thrust lies within this fraction of its label. */
export const spread = 0.03;
/** Error of one thrust reading, as a fraction. There is one reading a second. */
const gauge = 0.025;
/** Seconds between the limit tripping and the engine actually stopping. */
export const lag = 0.5;
export const burns = [5, 10, 20];
export const limits = { min: 80, max: 99 };
/** Test firings allowed on each contract. */
export const allowance = 2;

/** What the player chose. Results are always worked out again from this. */
export type Test = {
  contract: string;
  engine: string;
  burn: number;
  limit: number;
};
export type Firing = {
  burn: number;
  limit: number;
  seconds: number;
  /** "full" ran as planned, "stopped" hit the limit, "damaged" passed 100% heat. */
  result: "full" | "stopped" | "damaged";
  /** The pump was overheating when the test ended. */
  fault: boolean;
  /** Pump heat in percent of its damage point, ten readings a second. */
  trace: { t: number; heat: number }[];
  /** Thrust readings in newtons. */
  samples: number[];
};
export function labelThrust(engine: string) {
  const part = catalog.Engine.find((p) => p.id === engine);
  if (!part) throw Error("Unknown engine " + engine);
  return part.thrust;
}
/** Real thrust of one engine unit. Every contract gets its own units. */
export function unitThrust(
  seed: number,
  contract: string,
  engine: string,
  unit: number,
) {
  const next = random([seed, contract, engine, "unit", unit].join("|"));
  return Math.round(labelThrust(engine) * (1 + spread * (2 * next() - 1)));
}
export function fire(
  key: string,
  { burn, limit }: Pick<Test, "burn" | "limit">,
  thrust: number,
): Firing {
  const next = random(key);
  const slope = 1.2 + next() * 0.6;
  const faulty = next() < 0.25;
  const onset = faulty ? 3 + next() * 12 : Infinity;
  const ramp = 4 + next() * 10;
  const trace = [];
  let stop = Infinity;
  let damaged = false;
  let t = 0;
  for (let i = 0; ; i++) {
    t = i / 10;
    const real = 60 + slope * t + ramp * Math.max(0, t - onset);
    const heat = Math.round((real + next() * 2 - 1) * 10) / 10;
    trace.push({ t, heat });
    if (real >= 100) {
      damaged = true;
      break;
    }
    if (stop === Infinity && heat >= limit && t < burn) stop = t + lag;
    if (t >= Math.min(burn, stop)) break;
  }
  const samples = Array.from({ length: Math.floor(t) }, () =>
    Math.round(thrust * (1 + gauge * normal(next))),
  );
  return {
    burn,
    limit,
    seconds: t,
    result: damaged ? "damaged" : t < burn ? "stopped" : "full",
    fault: t > onset,
    trace,
    samples,
  };
}
/** Replays every test of one engine on one contract. */
export function bench(
  seed: number,
  tests: Test[],
  contract: string,
  engine: string,
) {
  let unit = 0;
  let samples: number[] = [];
  const firings = tests
    .filter((x) => x.contract === contract && x.engine === engine)
    .map((test, i) => {
      const thrust = unitThrust(seed, contract, engine, unit);
      const firing = fire(
        [seed, contract, engine, "fire", i].join("|"),
        test,
        thrust,
      );
      // A burned-out engine is replaced, so its readings no longer apply.
      if (firing.result === "damaged") {
        unit++;
        samples = [];
      } else samples = [...samples, ...firing.samples];
      return firing;
    });
  return { firings, samples, thrust: unitThrust(seed, contract, engine, unit) };
}
export type Estimate = {
  thrust: number;
  /** Newtons either side that very likely hold the real value. */
  error: number;
  source: "label" | "stand" | "flight";
};
export function estimate(engine: string, samples: number[]): Estimate {
  const label = labelThrust(engine);
  const n = samples.length;
  const error = (2 * gauge) / Math.sqrt(n);
  if (!n || error >= spread)
    return { thrust: label, error: label * spread, source: "label" };
  const mean = samples.reduce((a, b) => a + b, 0) / n;
  return { thrust: Math.round(mean), error: mean * error, source: "stand" };
}
