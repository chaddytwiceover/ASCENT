import { it, expect } from "vitest";
import { Flight } from "./flight";
import { forces, validate, sample } from "./domain";
const config = validate(20000, 300000);
function run(f = new Flight(config), fps = 60, speed = 1) {
  f.start();
  for (let i = 0; i < (10 * fps) / speed; i++) f.advance(1 / fps, speed);
  return f;
}
it("matches analytical solution", () => {
  const f = run();
  expect(forces(config).ratio).toBeCloseTo(1.529, 3);
  expect(f.status).toBe("Complete");
  expect(f.history.length).toBe(101);
  for (const { t, h, v, a } of f.history) {
    expect(a).toBeCloseTo(5.19, 6);
    expect(v).toBeCloseTo(t * 5.19, 6);
    expect(h).toBeCloseTo(2.595 * t * t, 6);
  }
  expect(f.snapshot.h).toBeCloseTo(259.5, 6);
  expect(f.snapshot.v).toBeCloseTo(51.9, 6);
});
it.each([150000, 196200, 0])("supports %i N", (n) => {
  expect(run(new Flight(validate(20000, n))).snapshot).toEqual(
    sample(10, 0, 0, 0),
  );
});
it("preserves outcomes across clocks", () => {
  expect(run(undefined, 144, 2).history).toEqual(run(undefined, 30).history);
  expect(run(new Flight(config, 60)).snapshot.h).toBeCloseTo(259.5, 6);
});
it("retains debt and handles commands", () => {
  const f = new Flight(config);
  f.start();
  f.advance(3);
  expect(f.lag).toBe(true);
  f.pause();
  f.advance(2);
  expect(f.snapshot.t).toBe(2);
  f.start();
  f.advance(0);
  expect(f.snapshot.t).toBe(3);
  f.abort();
  f.start();
  f.advance(1);
  expect(f.status).toBe("Aborted");
  expect(f.snapshot.t).toBe(3);
  f.reset();
  expect(f.history).toEqual(new Flight(config).history);
  f.start();
  f.advance(Infinity);
  expect(f.status).toBe("Fault");
});
it("rejects invalid inputs", () => {
  for (const [m, t] of [
    [0, 1],
    [-1, 1],
    [NaN, 0],
    [1, Infinity],
    [1, -1],
  ])
    expect(() => validate(m, t)).toThrow();
  expect(() => sample(1, NaN, 1, 1)).toThrow();
});

it("interpolates only the drawn altitude between physics steps", () => {
  const flight = new Flight(validate(20000, 300000), 10);
  flight.start();
  flight.advance(0.25);
  const { h } = flight.snapshot;
  const before = 0.5 * 5.19 * 0.1 ** 2;
  expect(flight.snapshot.t).toBeCloseTo(0.2, 9);
  expect(flight.renderHeight).toBeCloseTo((before + h) / 2, 9);
  flight.pause();
  const held = flight.renderHeight;
  flight.advance(1);
  expect(flight.renderHeight).toBe(held);
  flight.abort();
  expect(flight.renderHeight).toBe(h);
  flight.reset();
  expect(flight.renderHeight).toBe(0);
});
it("draws underpowered and completed runs at the simulated altitude", () => {
  const grounded = new Flight(validate(20000, 150000));
  grounded.start();
  grounded.advance(1);
  expect(grounded.renderHeight).toBe(0);
  const flight = new Flight(validate(20000, 300000));
  flight.start();
  while (flight.status === "Running") flight.advance(0.7);
  expect(flight.renderHeight).toBe(flight.snapshot.h);
  expect(flight.renderHeight).toBeCloseTo(259.5, 6);
});
