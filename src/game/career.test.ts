import { expect, it } from "vitest";
import { parse } from "../storage";
import {
  blockers,
  doubtful,
  firingsLeft,
  flightProfile,
  flightScenario,
  aboveAt,
  meets,
  results,
  simulate,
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
  type Contract,
} from "./career";
import { profileOf } from "./ascent";
import { validate } from "./domain";
import { assemble, catalog, slots, type Design } from "./catalog";
import { Flight, restoreFlight } from "./flight";
import { bench, fire, labelThrust, unitThrust } from "./stand";

/** Static Fire needs a cutoff before the stack gets light enough to lift. */
const plan = (i: number) => (i === 0 ? 25 : undefined);
function fly(career: Career, i: number, abort = false, cutoff = plan(i)) {
  const flight = new Flight(
    flightScenario(career, contracts[i]),
    120,
    flightProfile(career, cutoff),
  );
  flight.start();
  if (abort) {
    flight.advance(1);
    flight.abort();
  }
  flight.finish();
  return flight;
}
const designs = slots.reduce<Design[]>(
  (list, slot) =>
    list.flatMap((d) => catalog[slot].map((p) => ({ ...d, [slot]: p.id }))),
  [{} as Design],
);
const attempt = (
  career: Career,
  i: number,
  predicted = -999,
  cutoff = plan(i),
) => settle(career, contracts[i], fly(career, i, false, cutoff), predicted);
/** Cutoffs worth trying: none, then whole seconds while the tank lasts. */
const cutoffs = (career: Career, contract: Contract) =>
  contract.goals.some((g) => g.max !== undefined)
    ? Array.from({ length: 80 }, (_, i) => i + 1)
    : [undefined];
/** First design and cutoff that win, found with a quick check and confirmed. */
function solve(career: Career, i: number) {
  const contract = contracts[i];
  for (const d of designs) {
    const c = equip(career, d);
    if (!c || blockers(c, contract).length) continue;
    const scenario = flightScenario(c, contract);
    for (const cutoff of cutoffs(c, contract)) {
      const quick = simulate(scenario, flightProfile(c, cutoff), 20);
      const r = results(quick, aboveAt(contract));
      if (!contract.goals.every((g) => meets(g, r))) continue;
      const done = attempt(c, i, -999, cutoff);
      if (done.report.outcome === "success") return done;
    }
  }
}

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
        [4, "e1"],
        [6, "e3"],
        [7, "e3"],
      ].map(([i, e]) => sign * deviation(seed, i as number, e as string)),
    );
    if (worst > score) [best, score] = [seed, worst];
  }
  expect(score).toBeGreaterThan(0.02);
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
      const solution = solve(career, i);
      expect(solution, contract.title).toBeTruthy();
      career = solution!.career;
      expect(standing(career).rp).toBeGreaterThanOrEqual(0);
      expect(parse(JSON.stringify({ version: 3, ...career }))).toEqual(career);
    });
    expect(ranks[standing(career).rank].name).toBe("Mission Director");
  },
);
it("starts with a stack that suits the first contract but not the second", () => {
  const start = recruit("", "analyst");
  expect(start.name).toBe("Rookie");
  expect(attempt(start, 0).report.outcome).toBe("success");
  // Without a cutoff it gets light enough to lift, and leaves the pad.
  const long = settle(
    start,
    contracts[0],
    simulate(flightScenario(start, contracts[0]), flightProfile(start)),
    0,
  );
  expect(long.report.outcome).toBe("missed");
  expect(long.report.h).toBeGreaterThan(0);
  const { career, report } = attempt(attempt(start, 0).career, 1);
  expect(report).toMatchObject({ outcome: "missed", xp: 0, rp: 0 });
  expect(report.h).toBeLessThan(200);
  expect(career.completed).toEqual(["static-fire"]);
});
it("stops the engine on time, on empty and by hand", () => {
  const start = recruit("Ada", "analyst", 5);
  const planned = fly(start, 0);
  expect(planned.engineStop?.t).toBeCloseTo(25, 6);
  expect(attempt(start, 0).report).toMatchObject({ burn: 25, cutoff: 25 });
  const empty = simulate(
    flightScenario(start, contracts[1]),
    flightProfile(start),
  );
  // 4,000 kg of propellant at 150 kN / 2,000 m/s.
  const flow = flightScenario(start, contracts[1]).thrust / 2000;
  expect(empty.engineStop?.t).toBeCloseTo(4000 / flow, 6);
  const hand = new Flight(
    flightScenario(start, contracts[0]),
    120,
    flightProfile(start),
  );
  hand.start();
  hand.advance(12);
  while (hand.lag) hand.advance(0);
  expect(hand.cut()).toBe(true);
  hand.finish();
  expect(hand.engineStop?.t).toBeCloseTo(12, 6);
  const { report } = settle(start, contracts[0], hand, 0, true);
  // On target, but a hand on the cutoff earns no prediction bonus.
  expect(report).toMatchObject({ manual: true, accurate: false });
});
it("pays each contract once and never pays for an abort", () => {
  const start = recruit("Ada", "analyst");
  const aborted = settle(start, contracts[0], fly(start, 0, true), 0);
  expect(aborted.report).toMatchObject({ outcome: "aborted", xp: 0 });
  const once = attempt(start, 0);
  expect(once.report).toMatchObject({ xp: 40, rp: 10, h: 0 });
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
  // A different cutoff is a different plan, so it can still earn the bonus.
  expect(attempt(wrong.career, 0, 0, 22).report).toMatchObject({ xp: 10 });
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
  expect(blockers(career, contracts[3])).toEqual([
    "This contract requires the Survey array.",
  ]);
  const wild = { ...career, design: { ...career.design, Engine: "e3" } };
  expect(blockers(wild, contracts[0])).toHaveLength(2);
});
it("rejects damaged or impossible saves", () => {
  const good = { version: 3, ...recruit("Ada", "analyst", 5) };
  expect(parse(JSON.stringify(good)).name).toBe("Ada");
  for (const bad of [
    { version: 4 },
    { seed: "x" },
    { tests: [{ contract: "sprint", engine: "e1", burn: 7, limit: 90 }] },
    { background: "toString" },
    { design: { ...good.design, Tank: "x" } },
    { completed: ["first-flight", "first-flight"] },
    { bought: ["e3"] },
    { bought: ["zz"] },
    { log: [{}] },
  ])
    expect(() => parse(JSON.stringify({ ...good, ...bad }))).toThrow();
  expect(() => parse("{")).toThrow();
});

it("leaves every goal reachable at the very edge of engine variation", () => {
  // Rank when each contract opens, without bonuses.
  const ranksAt = [0, 0, 1, 1, 1, 2, 2, 3];
  contracts.forEach((contract, i) => {
    const career = recruit("Ada", "analyst", 5);
    for (const k of [-0.03, 0.03]) {
      const ok = designs.some((d) => {
        if (assemble(d).issue) return false;
        const parts = Object.values(d);
        if (parts.some((id) => id in store && store[id] > ranksAt[i]))
          return false;
        if (!contract.carry.every((id) => parts.includes(id))) return false;
        const { mass, thrust } = assemble(d).scenario;
        const scenario = validate(mass, thrust * (1 + k));
        const c = { ...career, design: d };
        return cutoffs(c, contract).some((cutoff) => {
          const r = results(
            simulate(scenario, flightProfile(c, cutoff), 20),
            aboveAt(contract),
          );
          return contract.goals.every((g) => meets(g, r));
        });
      });
      expect(ok, contract.title + " at " + k).toBe(true);
    }
  });
});
it("opens the test stand at Test Engineer and limits firings", () => {
  const start = recruit("Ada", "analyst", 5);
  expect(testFire(start, contracts[0], 10, 90)).toBe(start);
  let career: Career = {
    ...start,
    completed: ["static-fire", "first-flight"],
  };
  const heavy = contracts[3];
  expect(knownThrust(career, heavy)).toMatchObject({ source: "label" });
  career = testFire(testFire(career, heavy, 20, 90), heavy, 20, 90);
  expect(firingsLeft(career, heavy)).toBe(0);
  expect(testFire(career, heavy, 20, 90)).toBe(career);
  expect(firingsLeft(career, contracts[4])).toBe(2);
  expect(parse(JSON.stringify({ version: 3, ...career }))).toEqual(career);
});
it("narrows the thrust estimate with longer burns, and it is honest", () => {
  let inside = 0,
    count = 0;
  for (let seed = 0; seed < 400; seed++) {
    let career: Career = {
      ...recruit("Ada", "analyst", seed),
      completed: ["static-fire", "first-flight"],
    };
    career = testFire(career, contracts[3], 20, 92);
    const known = knownThrust(career, contracts[3]);
    if (known.source !== "stand") continue;
    const real = flightScenario(career, contracts[3]).thrust;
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
  // Too high on a full tank, but a cutoff can bring it into the slot.
  expect(doubtful(fixed, contracts[2])).toBe(false);
  const senior = {
    ...start,
    completed: contracts.slice(0, 5).map((c) => c.id),
  };
  expect(doubtful(senior, contracts[5])).toBe(false);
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
  expect(next.log[0]).toMatchObject({ thrust: 150000, burn: 25 });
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

it("restores a full flight, including an engine stopped by hand", () => {
  const career = recruit("Ada", "analyst", 5);
  const design = { ...career.design, Structure: "s1", Engine: "e1" };
  const { scenario } = assemble(design);
  const whole = new Flight(scenario, 120, profileOf(design));
  whole.start();
  whole.advance(9);
  while (whole.lag) whole.advance(0);
  whole.cut();
  whole.advance(4.3);
  while (whole.lag) whole.advance(0);
  const back = restoreFlight(
    scenario,
    whole.snapshot.t,
    profileOf(design, whole.engineStop!.t),
  );
  expect(back.snapshot).toEqual(whole.snapshot);
  expect(back.engineStop).toEqual(whole.engineStop);
  back.finish();
  whole.finish();
  expect(back.peak).toBe(whole.peak);
  expect(back.landing).toBe(whole.landing);
});

it("keeps an older career and opens the contracts added since", () => {
  const old = {
    version: 2,
    ...recruit("Ada", "analyst", 5),
    completed: ["static-fire", "first-flight", "heavy-eyes", "gentle-hands"],
  };
  const career = parse(JSON.stringify(old));
  expect(standing(career)).toMatchObject({ xp: 250, rank: 2 });
  expect(isOpen(career, "ceiling")).toBe(true);
  expect(isOpen(career, "hang-time")).toBe(true);
  expect(isOpen(career, "sprint")).toBe(false);
});
