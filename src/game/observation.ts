import { forces, gravity, sample, type Scenario } from "./domain";

export const observationContract = "gentle-hands";
export const observationFloor = 60;
export const observationMinimum = 4;
export const loadLimit = 12.4;
export const defaultCutoff = 10;
export const observationTimeout = 60;
export const flightHz = 120;
export const cutoffOptions = Array.from({ length: 21 }, (_, i) => 2 + i / 2);

export type ObservationPlan = {
  plannedCutoff: number;
  manualTick?: number;
};

export type ObservationReport = {
  kind: "observation";
  plannedCutoff: number;
  cutoffTick: number | null;
  apogee: number;
  peakLoad: number;
  observed: number;
  end: "landed" | "grounded" | "timeout" | "aborted";
};

export function observationPass({
  observed,
  peakLoad,
  end,
}: ObservationReport) {
  return (
    end === "landed" && observed >= observationMinimum && peakLoad <= loadLimit
  );
}

/** Exact two-arc trajectory sampled by the fixed-step clock. */
export function observationTrajectory(scenario: Scenario, cutoff: number) {
  const { a } = forces(scenario);
  const burnHeight = (a * cutoff ** 2) / 2;
  const burnSpeed = a * cutoff;
  const apexTime = cutoff + burnSpeed / gravity;
  const apex = burnHeight + burnSpeed ** 2 / (2 * gravity);
  const landing = apexTime + Math.sqrt((2 * apex) / gravity);
  const endTime = Math.min(landing, observationTimeout);
  const peakLoad = scenario.thrust / scenario.mass;

  // The floor can be crossed during the burn, or later on the ballistic arc.
  const floorOffset = Math.sqrt(
    (2 * Math.max(0, apex - observationFloor)) / gravity,
  );
  const enter =
    burnHeight >= observationFloor
      ? Math.sqrt((2 * observationFloor) / a)
      : apexTime - floorOffset;
  const exit = apexTime + floorOffset;

  function reading(t: number) {
    const time = Math.min(t, endTime);
    if (time >= landing) return sample(time, 0, 0, 0);
    if (time < cutoff) return sample(time, (a * time ** 2) / 2, a * time, a);
    const fromApex = time - apexTime;
    return sample(
      time,
      Math.max(0, apex - (gravity * fromApex ** 2) / 2),
      -gravity * fromApex,
      -gravity,
    );
  }

  return {
    endTime,
    apexTime,
    reading,
    metrics(t: number) {
      const time = Math.min(t, endTime);
      return {
        apogee: reading(Math.min(time, apexTime)).h,
        peakLoad: time > 0 ? peakLoad : 0,
        observed:
          apex >= observationFloor
            ? Math.max(0, Math.min(time, exit) - enter)
            : 0,
      };
    },
    end: (landing > observationTimeout
      ? "timeout"
      : a > 0
        ? "landed"
        : "grounded") as ObservationReport["end"],
  };
}
