import { expect, it } from "vitest";
import { initial, assemble, catalog, slots } from "./catalog";
it("reproduces the reference vehicle", () => {
  expect(assemble(initial)).toMatchObject({
    issue: "",
    scenario: { mass: 20000, thrust: 300000 },
    weight: 196200,
    cost: 55,
  });
});
it("checks every combination independently", () => {
  for (let mask = 0; mask < 32; mask++) {
    const d = { ...initial };
    slots.forEach((slot, i) => (d[slot] = catalog[slot][(mask >> i) & 1].id));
    const result = assemble(d);
    const mass =
      20000 +
      (mask & 1 ? 800 : 0) +
      (mask & 2 ? 3000 : 0) +
      (mask & 4 ? 5000 : 0) -
      (mask & 8 ? 1000 : 0) -
      (mask & 16 ? 1000 : 0);
    expect(result.scenario.mass).toBe(mass);
    expect(result.ratio).toBeCloseTo(
      (mask & 16 ? 150000 : 300000) / (mass * 9.81),
    );
    expect(!!result.issue).toBe(!!(mask & 8) && !(mask & 16));
  }
  expect(() => assemble({ ...initial, Tank: "unknown" })).toThrow();
});
