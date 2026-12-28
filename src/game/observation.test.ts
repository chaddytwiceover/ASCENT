import { expect, it } from "vitest";
import { Flight, restoreFlight } from "./flight";
import { validate } from "./domain";
import {
  flightHz,
  observationPass,
  observationTrajectory,
} from "./observation";
import { contracts, recruit, settle } from "./career";
import { parse } from "../storage";

function finish(flight: Flight, delta = 0.5, speed = 1) {
  flight.start();
  while (flight.status === "Running") flight.advance(delta, speed);
  return flight.observation!;
}

it.each([
  [25000, 9],
  [25800, 11],
])(
  "supports the %i kg strategy across thrust extremes",
  (mass, plannedCutoff) => {
    for (const thrust of [291000, 300000, 309000]) {
      const scenario = validate(mass, thrust);
      const flight = new Flight(scenario, flightHz, { plannedCutoff });
      const result = finish(flight);
      const a = thrust / mass - 9.81;
      const speed = a * plannedCutoff;
      const expected = (a * plannedCutoff ** 2) / 2 + speed ** 2 / (2 * 9.81);
      expect(result.apogee).toBeCloseTo(expected, 9);
      expect(result.cutoffTick).toBe(plannedCutoff * flightHz);
      expect(result.peakLoad).toBe(thrust / mass);
      expect(observationPass(result)).toBe(true);
      expect(flight.snapshot.h).toBe(0);
      expect(flight.currentThrust).toBe(0);
      expect(
        finish(new Flight(scenario, flightHz, { plannedCutoff }), 1 / 59, 2),
      ).toEqual(result);
    }
  },
);

it("measures observation between exact coast crossings and counts no time at tangency", () => {
  const scenario = validate(25000, 295250);
  const a = 2;
  const tangent = Math.sqrt(120 / (a + a ** 2 / 9.81));
  const exact = observationTrajectory(scenario, tangent);
  expect(exact.metrics(exact.endTime).observed).toBeCloseTo(0, 6);
  const arc = observationTrajectory(scenario, 7.5);
  const apex = ((a + a ** 2 / 9.81) * 7.5 ** 2) / 2;
  expect(arc.metrics(arc.endTime).observed).toBeCloseTo(
    2 * Math.sqrt((2 * (apex - 60)) / 9.81),
  );
});

it("can miss after manual cutoff and restores queued and executed cutoffs", () => {
  const scenario = validate(25000, 300000);
  const flight = new Flight(scenario, flightHz, { plannedCutoff: 9 });
  flight.start();
  flight.advance(2);
  flight.advance(2);
  flight.cutoff();
  const queued = restoreFlight(
    scenario,
    flight.tick / flightHz,
    flight.observationPlan,
  );
  const missed = finish(flight);
  expect(missed).toMatchObject({ cutoffTick: 481, observed: 0 });
  expect(observationPass(missed)).toBe(false);
  expect(finish(queued)).toEqual(missed);
  const before = restoreFlight(scenario, 7, { plannedCutoff: 9 });
  expect(before.currentThrust).toBe(300000);
  const after = restoreFlight(scenario, 11, { plannedCutoff: 9 });
  expect(after.currentThrust).toBe(0);
  expect(finish(after)).toEqual(finish(before));
});

it("distinguishes grounded, timeout, excessive load and abort", () => {
  const run = (mass: number, thrust: number) =>
    new Flight(validate(mass, thrust), flightHz, { plannedCutoff: 10 });
  expect(finish(run(25000, 150000))).toMatchObject({
    end: "grounded",
    observed: 0,
  });
  const timeout = finish(run(100, 1000000));
  expect(timeout.end).toBe("timeout");
  expect(observationPass(timeout)).toBe(false);
  const overload = finish(run(20000, 300000));
  expect(overload.observed).toBeGreaterThan(4);
  expect(observationPass(overload)).toBe(false);
  const aborted = run(25000, 300000);
  aborted.start();
  for (let i = 0; i < 7; i++) aborted.advance(2);
  expect(aborted.observation?.observed).toBeGreaterThan(4);
  aborted.abort();
  const career = {
    ...recruit("Ada", "analyst", 7),
    completed: contracts.slice(0, 3).map((c) => c.id),
  };
  const contract = contracts[3];
  expect(settle(career, contract, aborted, 0).report.outcome).toBe("aborted");
  const good = run(25000, 300000);
  const measured = finish(good).apogee;
  const first = settle(career, contract, good, measured);
  expect(first.report).toMatchObject({
    outcome: "success",
    xp: 90,
    h: 0,
    accurate: true,
  });
  expect(parse(JSON.stringify({ version: 2, ...first.career }))).toEqual(
    first.career,
  );
  expect(settle(first.career, contract, good, measured).report.xp).toBe(0);
});
