import { expect, it } from "vitest";
import { parse } from "../storage";
import {
  blockers,
  doubtful,
  firingsLeft,
  flightScenario,
  flightVehicle,
  knownThrust,
  test as testFire,
  buy,
  contracts,
  giveBack,
  isAccurate,
  isOpen,
  owns,
  price,
  ranks,
  recruit,
  settle,
  standing,
  store,
  backgrounds,
  type Background,
  type Career,
} from "./career";
import {
  ascentContract,
  ascentPass,
  defaultAscentCutoff,
  simulateAscent,
} from "./ascent";
import { assemble, catalog, slots, type Design } from "./catalog";
import {
  defaultCutoff,
  flightHz,
  observationContract,
  observationPass,
  observationTrajectory,
} from "./observation";
import { validate } from "./domain";
import { Flight, restoreFlight } from "./flight";
import { bench, fire, labelThrust, unitThrust } from "./stand";

function fly(career: Career, i: number, abort = false) {
  const c = contracts[i];
  const flight = new Flight(
    flightScenario(career, c),
    flightHz,
    c.id === observationContract ? { plannedCutoff: defaultCutoff } : undefined,
    c.id === ascentContract
      ? {
          vehicle: flightVehicle(career, c),
          plan: { plannedCutoff: defaultAscentCutoff },
        }
      : undefined,
  );
  flight.start();
  if (abort) {
    flight.advance(1);
    flight.abort();
  }
  while (flight.status === "Running") flight.advance(1);
  return flight;
}
const designs = slots.reduce<Design[]>(
  (list, slot) =>
    list.flatMap((d) => catalog[slot].map((p) => ({ ...d, [slot]: p.id }))),
  [{} as Design],
);
const attempt = (career: Career, i: number, predicted = -999) =>
  settle(career, contracts[i], fly(career, i), predicted);

/** Buys what a design needs, returning unused parts first when short of points. */
function equip(career: Career, design: Design): Career | null {
  let next: Career = { ...career, design };
  for (const id of next.bought) next = giveBack(next, id);
  for (const id of Object.values(design)) next = buy(next, id);
  return Object.values(design).every((id) => owns(next, id)) ? next : null;
}

const deviation = (seed: number, i: number, engine: string) =>
  unitThrust(seed, contracts[i].id, engine, 0) / labelThrust(engine) - 1;
/** Seeds whose useful engines on every contract are nearly as weak, or strong, as they come. */
function extreme(sign: 1 | -1) {
  let best = 0,
    score = -1;
  for (let seed = 0; seed < 60000; seed++) {
    const worst = Math.min(
      ...[
        [2, "e1"],
        [3, "e1"],
        [4, "e3"],
        [5, "e3"],
      ].map(([i, e]) => sign * deviation(seed, i as number, e as string)),
    );
    if (worst > score) [best, score] = [seed, worst];
  }
  expect(score).toBeGreaterThan(0.022);
  return best;
}
const careers = [7, 1234, 99999, extreme(1), extreme(-1)].flatMap((seed) =>
  (Object.keys(backgrounds) as Background[]).map((b) => [b, seed] as const),
);
it.each(careers)(
  "can finish the whole career as %s with seed %i and no bonus",
  (background, seed) => {
    let career = recruit("Ada", background, seed);
    contracts.forEach((contract, i) => {
      expect(isOpen(career, contract.id)).toBe(true);
      const solution = designs
        .map((d) => equip(career, d))
        .find(
          (c) =>
            c &&
            !blockers(c, contract).length &&
            attempt(c, i).report.outcome === "success",
        );
      expect(solution, contract.title).toBeTruthy();
      career = attempt(solution!, i).career;
      expect(standing(career).rp).toBeGreaterThanOrEqual(0);
      expect(parse(JSON.stringify({ version: 2, ...career }))).toEqual(career);
    });
    expect(ranks[standing(career).rank].name).toBe("Mission Director");
  },
);
it("starts with a stack that suits the first contract but not the second", () => {
  const start = recruit("", "analyst");
  expect(start.name).toBe("Rookie");
  expect(attempt(start, 0).report.outcome).toBe("success");
  const { career, report } = attempt(attempt(start, 0).career, 1);
  expect(report).toMatchObject({ outcome: "missed", h: 0, xp: 0, rp: 0 });
  expect(career.completed).toEqual(["static-fire"]);
});
it("pays each contract once and never pays for an abort", () => {
  const start = recruit("Ada", "analyst");
  const aborted = settle(start, contracts[0], fly(start, 0, true), 0);
  expect(aborted.report).toMatchObject({ outcome: "aborted", xp: 0 });
  const once = attempt(start, 0);
  expect(once.report).toMatchObject({ xp: 40, rp: 10 });
  const twice = attempt(once.career, 0);
  expect(twice.report).toMatchObject({ outcome: "success", xp: 0, rp: 0 });
  expect(standing(twice.career)).toEqual(standing(once.career));
});
it("pays the prediction bonus only before a stack has flown", () => {
  const start = recruit("Ada", "propulsion");
  expect(attempt(start, 0, 0).report).toMatchObject({ xp: 50, rp: 15 });
  const wrong = attempt(start, 0, 80);
  expect(wrong.report.accurate).toBe(false);
  expect(attempt(wrong.career, 0, 0).report).toMatchObject({
    accurate: true,
    xp: 0,
  });
  // An abort still shows how the stack behaves.
  const peek = settle(start, contracts[0], fly(start, 0, true), 0);
  expect(attempt(peek.career, 0, 0).report.xp).toBe(40);
});
it("judges predictions by tolerance and handles zero altitude", () => {
  expect(isAccurate(1, 0, 0.1)).toBe(true);
  expect(isAccurate(2, 0, 0.1)).toBe(false);
  expect(isAccurate(285, 259.5, 0.1)).toBe(true);
  expect(isAccurate(290, 259.5, 0.1)).toBe(false);
  expect(isAccurate(290, 259.5, 0.15)).toBe(true);
});
it("gates parts by rank and points, and refunds what was paid", () => {
  const start = recruit("Ada", "structures");
  expect(buy(start, "p2")).toBe(start);
  const junior = { ...start, completed: ["static-fire", "first-flight"] };
  expect(standing(junior)).toEqual({ xp: 100, rp: 30, rank: 1 });
  expect(buy(junior, "e3")).toBe(junior);
  const stocked = buy(buy(junior, "t2"), "b2");
  expect(price("t2", "structures")).toBe(15);
  expect(standing(stocked).rp).toBe(30 - 15 - 6);
  expect(giveBack(stocked, "t2").bought).toEqual(["b2"]);
  const fitted = { ...stocked, design: { ...stocked.design, Tank: "t2" } };
  expect(giveBack(fitted, "t2")).toBe(fitted);
  expect(Object.keys(store).every((id) => !owns(start, id))).toBe(true);
});
it("explains why a design cannot launch", () => {
  const career = recruit("Ada", "analyst");
  expect(blockers(career, contracts[2])).toEqual([
    "This contract requires the Survey array.",
  ]);
  const wild = { ...career, design: { ...career.design, Engine: "e3" } };
  expect(blockers(wild, contracts[0])).toHaveLength(2);
});
it("rejects damaged or impossible saves", () => {
  const good = { version: 2, ...recruit("Ada", "analyst", 5) };
  expect(parse(JSON.stringify(good)).name).toBe("Ada");
  for (const bad of [
    { version: 3 },
    { seed: "x" },
    { tests: [{ contract: "sprint", engine: "e1", burn: 7, limit: 90 }] },
    { background: "toString" },
    { design: { ...good.design, Tank: "x" } },
    { completed: ["first-flight"] },
    { bought: ["e3"] },
    { bought: ["zz"] },
    { log: [{}] },
  ])
    expect(() => parse(JSON.stringify({ ...good, ...bad }))).toThrow();
  expect(() => parse("{")).toThrow();
});

it("leaves every goal reachable at the very edge of engine variation", () => {
  const reach = (design: Design, k: number) => {
    const { mass, thrust } = assemble(design).scenario;
    return (thrust * (1 + k)) / mass - 9.81;
  };
  for (const k of [-0.03, 0, 0.03])
    contracts.forEach((c, i) => {
      const rank = [0, 0, 1, 1, 2, 3][i];
      const ok = designs.some((d) => {
        const a = Math.max(0, reach(d, k));
        return (
          !assemble(d).issue &&
          Object.values(d).every((id) => !(id in store) || store[id] <= rank) &&
          c.carry.every((id) => Object.values(d).includes(id)) &&
          (c.id === observationContract
            ? (() => {
                const { mass, thrust } = assemble(d).scenario;
                const trajectory = observationTrajectory(
                  validate(mass, thrust * (1 + k)),
                  defaultCutoff,
                );
                return observationPass({
                  ...trajectory.metrics(trajectory.endTime),
                  kind: "observation",
                  plannedCutoff: defaultCutoff,
                  cutoffTick: defaultCutoff * flightHz,
                  end: trajectory.end,
                });
              })()
            : c.id === ascentContract
              ? (() => {
                  const built = assemble(d);
                  const sim = simulateAscent(
                    {
                      mass: built.scenario.mass,
                      thrust: built.scenario.thrust * (1 + k),
                      propellant: built.propellant,
                      burnRate: built.burnRate,
                      dragArea: built.dragArea,
                    },
                    { plannedCutoff: defaultAscentCutoff },
                  );
                  return ascentPass(sim.report, sim.endTime);
                })()
              : c.goals.every((g) => {
                const x = { a, v: a * 10, h: a * 50 }[g.key];
                return x >= (g.min ?? 0) && x <= (g.max ?? Infinity);
              }))
        );
      });
      expect(ok, c.title + " at " + k).toBe(true);
    });
});
it("opens the test stand at Test Engineer and limits firings", () => {
  const start = recruit("Ada", "analyst", 5);
  expect(testFire(start, contracts[0], 10, 90)).toBe(start);
  let career: Career = {
    ...start,
    completed: ["static-fire", "first-flight"],
  };
  const heavy = contracts[2];
  expect(knownThrust(career, heavy)).toMatchObject({ source: "label" });
  career = testFire(testFire(career, heavy, 20, 90), heavy, 20, 90);
  expect(firingsLeft(career, heavy)).toBe(0);
  expect(testFire(career, heavy, 20, 90)).toBe(career);
  expect(firingsLeft(career, contracts[3])).toBe(2);
  expect(parse(JSON.stringify({ version: 2, ...career }))).toEqual(career);
});
it("narrows the thrust estimate with longer burns, and it is honest", () => {
  let inside = 0,
    count = 0;
  for (let seed = 0; seed < 400; seed++) {
    let career: Career = {
      ...recruit("Ada", "analyst", seed),
      completed: ["static-fire", "first-flight"],
    };
    career = testFire(career, contracts[2], 20, 92);
    const known = knownThrust(career, contracts[2]);
    if (known.source !== "stand") continue;
    const real = flightScenario(career, contracts[2]).thrust;
    count++;
    if (Math.abs(known.thrust - real) <= known.error) inside++;
  }
  expect(count).toBeGreaterThan(250);
  expect(inside / count).toBeGreaterThan(0.9);
});
it("makes the shutdown limit a real trade-off", () => {
  const run = (limit: number) => {
    let seconds = 0,
      damaged = 0;
    for (let i = 0; i < 1500; i++) {
      const f = fire("t" + i, { burn: 20, limit }, 300000);
      expect(f.trace.at(-1)!.t).toBe(f.seconds);
      seconds += f.seconds / 1500;
      if (f.result === "damaged") damaged++;
    }
    return { seconds, damaged };
  };
  const [tight, middle, loose] = [80, 91, 99].map(run);
  expect(tight.damaged).toBe(0);
  expect(tight.seconds).toBeLessThan(middle.seconds - 2);
  expect(middle.damaged).toBeLessThan(loose.damaged / 4);
  expect(loose.damaged).toBeGreaterThan(100);
});
it("replaces a damaged engine and drops its readings", () => {
  const bad = Array.from({ length: 200 }, (_, seed) => seed).find(
    (seed) =>
      bench(
        seed,
        [{ contract: "x", engine: "e1", burn: 20, limit: 99 }],
        "x",
        "e1",
      ).firings[0].result === "damaged",
  )!;
  const after = bench(
    bad,
    [{ contract: "x", engine: "e1", burn: 20, limit: 99 }],
    "x",
    "e1",
  );
  expect(after.samples).toEqual([]);
  expect(after.thrust).toBe(unitThrust(bad, "x", "e1", 1));
});
it("learns the exact thrust once an engine has flown", () => {
  const start = recruit("Ada", "analyst", 5);
  const first = { ...attempt(start, 0).career };
  first.design = { ...first.design, Structure: "s1", Engine: "e1" };
  const { career, report } = attempt(first, 1);
  expect(knownThrust(career, contracts[1])).toEqual({
    thrust: report.thrust,
    error: 0,
    source: "flight",
  });
  expect(knownThrust(career, contracts[2]).source).toBe("label");
});
it("has Mara question only hopeless launches, and only early on", () => {
  const start = recruit("Ada", "analyst", 5);
  expect(doubtful(start, contracts[0])).toBe(false);
  expect(doubtful(start, contracts[1])).toBe(true);
  const fixed = {
    ...start,
    design: { ...start.design, Structure: "s1", Engine: "e1" },
  };
  expect(doubtful(fixed, contracts[1])).toBe(false);
  const senior = {
    ...start,
    completed: contracts.slice(0, 4).map((c) => c.id),
  };
  expect(doubtful(senior, contracts[4])).toBe(false);
});
it("upgrades a save from before engine testing", () => {
  const { seed, tests, ...old } = attempt(
    recruit("Ada", "analyst", 5),
    0,
    0,
  ).career;
  expect([seed, tests]).toEqual([5, []]);
  const log = old.log.map(
    ({ thrust, ...r }) => (expect(thrust).toBeTruthy(), r),
  );
  const text = JSON.stringify({ version: 1, ...old, log });
  const next = parse(text);
  expect(next.log[0].thrust).toBe(150000);
  expect(next.completed).toEqual(["static-fire"]);
  // Reloading before the first save must not change the engines.
  expect(parse(text)).toEqual(next);
});

it("restores an interrupted flight exactly where it stopped", () => {
  const { scenario } = assemble(recruit("Ada", "analyst", 5).design);
  const whole = new Flight(scenario);
  whole.start();
  while (whole.status === "Running") {
    whole.advance(0.7);
    const back = restoreFlight(scenario, whole.snapshot.t);
    if (whole.status !== "Running") break;
    expect(back.status).toBe("Paused");
    expect(back.snapshot).toEqual(whole.snapshot);
    expect(back.history).toEqual(whole.history);
  }
});
