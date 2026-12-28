import { expect, it } from "vitest";
import { coastGain, exhaust, terminal, timeAbove } from "./ascent";
import { gravity, validate } from "./domain";
import { Flight } from "./flight";

const scenario = validate(20000, 300000);
const flow = 300000 / exhaust;
const fly = (drag: number, chute: number, cutoff?: number) => {
  const flight = new Flight(scenario, 120, {
    propellant: 4000,
    drag,
    chute,
    ...(cutoff === undefined ? {} : { cutoff }),
  });
  flight.start();
  return flight;
};
it("matches the rocket equation without air", () => {
  const flight = fly(0, 0);
  const burn = 4000 / flow;
  flight.advance(burn + 0.5);
  while (flight.lag) flight.advance(0);
  const stop = flight.engineStop!;
  expect(stop.t).toBeCloseTo(burn, 9);
  // Tsiolkovsky with gravity loss: v = ve ln(m0/m1) - g t.
  const v = exhaust * Math.log(20000 / 16000) - gravity * burn;
  expect(stop.v).toBeCloseTo(v, 6);
  // Height is the integral of that speed.
  const m = (t: number) => 20000 - flow * t;
  const h =
    exhaust * ((m(burn) / flow) * Math.log(m(burn) / 20000) + burn) -
    (gravity * burn * burn) / 2;
  expect(stop.h).toBeCloseTo(h, 5);
  // Without air the coast is v²/2g.
  flight.finish();
  expect(flight.peak).toBeCloseTo(
    stop.h + (stop.v * stop.v) / (2 * gravity),
    3,
  );
});
it("coasts as high as the drag formula says", () => {
  const drag = 0.5 * 1.225 * 0.5 * 2.16;
  const flight = fly(drag, drag, 12);
  flight.finish();
  const { h, v } = flight.engineStop!;
  const mass = 20000 - flow * 12;
  expect(flight.peak).toBeCloseTo(h + coastGain(v, mass, drag), 0);
  expect(coastGain(v, mass, 0)).toBeCloseTo((v * v) / (2 * gravity), 6);
  expect(coastGain(v, mass, drag)).toBeLessThan(coastGain(v, mass, 0));
});
it("falls under the chute at terminal speed", () => {
  const chute = 0.5 * 1.225 * 1.4 * 800;
  const flight = fly(1, chute, 15);
  flight.finish();
  expect(flight.status).toBe("Complete");
  expect(flight.chute).toBe(true);
  const mass = 20000 - flow * 15;
  expect(-flight.landing).toBeCloseTo(terminal(mass, chute), 1);
  expect(flight.snapshot.h).toBe(0);
});
it("adds up time above an altitude between samples", () => {
  const path = [
    { t: 0, h: 0 },
    { t: 10, h: 100 },
    { t: 20, h: 100 },
    { t: 30, h: 0 },
  ];
  expect(timeAbove(path, 50)).toBeCloseTo(20, 9);
  expect(timeAbove(path, 200)).toBe(0);
});
it("holds a heavy rocket on the pad until it burns light enough", () => {
  // 18,000 kg on 150 kN: lifts once mass drops below F / g.
  const flight = new Flight(validate(18000, 150000), 120, {
    propellant: 4000,
    drag: 1,
    chute: 600,
  });
  flight.start();
  const lift = (18000 - 150000 / gravity) / (150000 / exhaust);
  flight.advance(lift - 0.5);
  while (flight.lag) flight.advance(0);
  expect(flight.snapshot.h).toBe(0);
  flight.advance(1.5);
  while (flight.lag) flight.advance(0);
  expect(flight.snapshot.h).toBeGreaterThan(0);
});
