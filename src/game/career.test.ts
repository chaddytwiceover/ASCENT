import { expect, it } from "vitest";
import { parse } from "../storage";
import {
  blockers,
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
import { assemble, catalog, slots, type Design } from "./catalog";
import { Flight } from "./flight";

function fly(career: Career, abort = false) {
  const flight = new Flight(assemble(career.design).scenario);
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
  settle(career, contracts[i], fly(career), predicted);

/** Buys what a design needs, returning unused parts first when short of points. */
function equip(career: Career, design: Design): Career | null {
  let next: Career = { ...career, design };
  for (const id of next.bought) next = giveBack(next, id);
  for (const id of Object.values(design)) next = buy(next, id);
  return Object.values(design).every((id) => owns(next, id)) ? next : null;
}

it.each(Object.keys(backgrounds) as Background[])(
  "can finish the whole career as %s without any bonus",
  (background) => {
    let career = recruit("Ada", background);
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
      expect(parse(JSON.stringify({ version: 1, ...career }))).toEqual(career);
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
  const aborted = settle(start, contracts[0], fly(start, true), 0);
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
  const peek = settle(start, contracts[0], fly(start, true), 0);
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
  const good = { version: 1, ...recruit("Ada", "analyst") };
  expect(parse(JSON.stringify(good)).name).toBe("Ada");
  for (const bad of [
    { version: 2 },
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
