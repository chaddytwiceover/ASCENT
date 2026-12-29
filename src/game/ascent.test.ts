import { expect, it } from "vitest";
import { parse } from "../storage";
import {
  ascentPass,
  coastApogee,
  simulateAscent,
  type AscentVehicle,
} from "./ascent";
import { contracts, recruit, settle } from "./career";
import { assemble } from "./catalog";
import { gravity, validate } from "./domain";
import { Flight, restoreFlight } from "./flight";
import { flightHz } from "./observation";

function finish(flight: Flight, delta = 0.5, speed = 1) {
  flight.start();
  while (flight.status === "Running") flight.advance(delta, speed);
  return flight.ascent!;
}

it("matches the analytical Tsiolkovsky rocket equation in zero drag", () => {
  const vehicle: AscentVehicle = {
    mass: 21500,
    thrust: 450000,
    propellant: 7000,
    burnRate: 600,
    dragArea: 0,
  };
  const burn = 8;
  const flight = new Flight(validate(vehicle.mass, vehicle.thrust), flightHz, undefined, {
    vehicle,
    plan: { plannedCutoff: burn },
  });
  flight.start();
  for (let i = 0; i < burn * 2; i++) flight.advance(0.5);
  const expectedV =
    (vehicle.thrust / vehicle.burnRate) *
      Math.log(vehicle.mass / (vehicle.mass - vehicle.burnRate * burn)) -
    gravity * burn;
  expect(flight.snapshot.v).toBeCloseTo(expectedV, 4);
  expect(flight.ascentTelemetry?.fuel).toBeCloseTo(
    vehicle.propellant - vehicle.burnRate * burn,
    6,
  );
});

it("predicts exact coast apogee with quadratic aerodynamic drag", () => {
  const vehicle: AscentVehicle = {
    mass: 21500,
    thrust: 450000,
    propellant: 7000,
    burnRate: 600,
    dragArea: 2,
  };
  const flight = new Flight(validate(vehicle.mass, vehicle.thrust), flightHz, undefined, {
    vehicle,
    plan: { plannedCutoff: 8 },
  });
  flight.start();
  for (let i = 0; i < 16; i++) flight.advance(0.5);
  const tel = flight.ascentTelemetry!;
  const predictedAtCutoff = coastApogee(
    flight.snapshot.h,
    flight.snapshot.v,
    tel.mass,
    vehicle.dragArea,
  );
  const report = finish(flight);
  expect(Math.abs(report.apogee - predictedAtCutoff)).toBeLessThan(0.05);
});

it.each([
  ["b1", 8],
  ["b2", 8.5],
] as const)(
  "supports %s + Glacier + Pulse 450 strategy at %s s across thrust extremes",
  (body, plannedCutoff) => {
    const built = assemble({
      Body: body,
      Payload: "p1",
      Tank: "t1",
      Structure: "s1",
      Engine: "e3",
    });
    for (const factor of [0.97, 1, 1.03]) {
      const thrust = Math.round(built.scenario.thrust * factor);
      const vehicle: AscentVehicle = {
        mass: built.scenario.mass,
        thrust,
        propellant: built.propellant,
        burnRate: built.burnRate,
        dragArea: built.dragArea,
      };
      const scenario = validate(vehicle.mass, thrust);
      const flight = new Flight(scenario, flightHz, undefined, {
        vehicle,
        plan: { plannedCutoff },
      });
      const result = finish(flight);
      expect(result.cutoffTick).toBe(plannedCutoff * flightHz);
      expect(result.burnoutTick).toBeNull();
      expect(ascentPass(result, flight.snapshot.t)).toBe(true);
      expect(flight.snapshot.h).toBe(0);
      expect(flight.currentThrust).toBe(0);
      expect(
        finish(
          new Flight(scenario, flightHz, undefined, {
            vehicle,
            plan: { plannedCutoff },
          }),
          1 / 59,
          2,
        ),
      ).toEqual(result);
    }
  },
);

it("cuts peak aerodynamic drag by more than half with the Summit fairing", () => {
  const run = (body: string) => {
    const built = assemble({
      Body: body,
      Payload: "p1",
      Tank: "t1",
      Structure: "s1",
      Engine: "e3",
    });
    return simulateAscent(
      {
        mass: built.scenario.mass,
        thrust: built.scenario.thrust,
        propellant: built.propellant,
        burnRate: built.burnRate,
        dragArea: built.dragArea,
      },
      { plannedCutoff: 8 },
    ).report;
  };
  const arc = run("b1");
  const summit = run("b2");
  expect(summit.peakDrag).toBeLessThan(arc.peakDrag * 0.45);
});

it("depletes propellant on burnout and supports live manual cutoff + restore", () => {
  const built = assemble({
    Body: "b1",
    Payload: "p1",
    Tank: "t1",
    Structure: "s1",
    Engine: "e3",
  });
  const vehicle: AscentVehicle = {
    mass: built.scenario.mass,
    thrust: built.scenario.thrust,
    propellant: built.propellant,
    burnRate: built.burnRate,
    dragArea: built.dragArea,
  };
  const scenario = validate(vehicle.mass, vehicle.thrust);

  // Full burnout empties the tank and misses the 36 s weather window.
  const full = new Flight(scenario, flightHz, undefined, {
    vehicle,
    plan: { plannedCutoff: null },
  });
  const burned = finish(full);
  expect(burned.fuelLeft).toBe(0);
  expect(burned.burnoutTick).toBeGreaterThan(11 * flightHz);
  expect(burned.cutoffTick).toBeNull();
  expect(ascentPass(burned, full.snapshot.t)).toBe(false);

  // Manual cutoff at T+8 s saves the burnout plan and restores bit-for-bit.
  const live = new Flight(scenario, flightHz, undefined, {
    vehicle,
    plan: { plannedCutoff: null },
  });
  live.start();
  for (let i = 0; i < 16; i++) live.advance(0.5);
  expect(live.canCutoff).toBe(true);
  live.cutoff();
  const restored = restoreFlight(
    scenario,
    live.tick / flightHz,
    undefined,
    { vehicle, plan: live.ascentPlan! },
  );
  const saved = finish(live);
  expect(saved.cutoffTick).toBe(8 * flightHz + 1);
  expect(ascentPass(saved, live.snapshot.t)).toBe(true);
  expect(finish(restored)).toEqual(saved);
});

it("handles grounded, timeout, abort and save round-trip", () => {
  const groundedVehicle: AscentVehicle = {
    mass: 25000,
    thrust: 150000,
    propellant: 7000,
    burnRate: 200,
    dragArea: 2,
  };
  const gFlight = new Flight(
    validate(groundedVehicle.mass, groundedVehicle.thrust),
    flightHz,
    undefined,
    { vehicle: groundedVehicle, plan: { plannedCutoff: 8 } },
  );
  expect(finish(gFlight)).toMatchObject({ end: "grounded", apogee: 0 });

  const fastVehicle: AscentVehicle = {
    mass: 26500,
    thrust: 450000,
    propellant: 11000,
    burnRate: 600,
    dragArea: 2,
  };
  const tFlight = new Flight(
    validate(fastVehicle.mass, fastVehicle.thrust),
    flightHz,
    undefined,
    { vehicle: fastVehicle, plan: { plannedCutoff: null } },
  );
  expect(finish(tFlight).end).toBe("timeout");

  const sprint = contracts[4];
  const career = {
    ...recruit("Ada", "analyst", 7),
    completed: contracts.slice(0, 4).map((c) => c.id),
    bought: ["e3"],
    design: {
      Body: "b1",
      Payload: "p1",
      Tank: "t1",
      Structure: "s1",
      Engine: "e3",
    },
  };
  const built = assemble(career.design);
  const okVehicle: AscentVehicle = {
    mass: built.scenario.mass,
    thrust: built.scenario.thrust,
    propellant: built.propellant,
    burnRate: built.burnRate,
    dragArea: built.dragArea,
  };
  const okFlight = new Flight(
    validate(okVehicle.mass, okVehicle.thrust),
    flightHz,
    undefined,
    { vehicle: okVehicle, plan: { plannedCutoff: 8 } },
  );
  const res = finish(okFlight);
  const settled = settle(career, sprint, okFlight, res.apogee);
  expect(settled.report).toMatchObject({
    outcome: "success",
    accurate: true,
    xp: 160,
    rp: 55,
  });
  expect(parse(JSON.stringify({ version: 2, ...settled.career }))).toEqual(
    settled.career,
  );
});
