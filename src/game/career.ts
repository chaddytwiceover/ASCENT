import {
  ascentContract,
  ascentPass,
  type AscentReport,
  type AscentVehicle,
} from "./ascent";
import {
  defaultCutoff,
  loadLimit,
  observationContract,
  observationMinimum,
  observationPass,
  observationTrajectory,
  type ObservationReport,
} from "./observation";
import { assemble, catalog, slots, type Design } from "./catalog";
import { forces, validate, type Scenario } from "./domain";
import type { Flight } from "./flight";
import {
  allowance,
  bench,
  estimate,
  labelThrust,
  spread,
  type Estimate,
  type Test,
} from "./stand";

export const ranks = [
  { name: "Engineering Intern", xp: 0 },
  { name: "Test Engineer", xp: 100 },
  { name: "Aerospace Engineer", xp: 250 },
  { name: "Senior Research Scientist", xp: 400 },
  { name: "Mission Director", xp: 600 },
];
export const backgrounds = {
  propulsion: {
    name: "Propulsion tech",
    perk: "Engines cost 25% less.",
    slots: ["Engine"],
    tolerance: 0.1,
  },
  structures: {
    name: "Airframe builder",
    perk: "Bodies, tanks and frames cost 25% less.",
    slots: ["Body", "Tank", "Structure"],
    tolerance: 0.1,
  },
  analyst: {
    name: "Flight analyst",
    perk: "Prediction bonus accepts a 15% miss instead of 10%.",
    slots: [] as string[],
    tolerance: 0.15,
  },
};
export type Background = keyof typeof backgrounds;

type Reading = "h" | "v" | "a";
export const readings: Record<Reading, [name: string, unit: string]> = {
  h: ["Altitude at T+10 s", "m"],
  v: ["Speed at T+10 s", "m/s"],
  a: ["Acceleration", "m/s²"],
};
type Goal = { key: Reading; min?: number; max?: number };
export type Contract = {
  id: string;
  title: string;
  from: string;
  brief: string;
  /** What the client says afterwards. */
  win: string;
  loss: string;
  goals: Goal[];
  /** Parts the client insists on. Checked before launch. */
  carry: string[];
  xp: number;
  rp: number;
};
/** In story order. Each contract opens when the one before it is complete. */
export const contracts: Contract[] = [
  {
    id: "static-fire",
    title: "Static Fire",
    from: "Mara Voss, Test Stand Lead",
    brief:
      "First day, so let's keep it on the ground. Run a full 10-second burn without the rocket leaving my pad. I mean it about the pad.",
    win: "Pad's still here. So are you. Good start.",
    loss: "I asked for one thing, and it was the pad.",
    goals: [{ key: "h", max: 0 }],
    carry: [],
    xp: 40,
    rp: 10,
  },
  {
    id: "first-flight",
    title: "First Flight",
    from: "Mara Voss, Test Stand Lead",
    brief:
      "Pad survived. Now I want one in the air. Get above 200 metres in 10 seconds. The engine you just burned can't lift that stack, so visit the hangar first.",
    win: "That's how it's done. Try not to look so surprised.",
    loss: "Still on the ground, or near enough. Check what you're lifting.",
    goals: [{ key: "h", min: 200 }],
    carry: [],
    xp: 60,
    rp: 20,
  },
  {
    id: "heavy-eyes",
    title: "Heavy Eyes",
    from: "Dr. Ilan Okoro, Earth Observation",
    brief:
      "My Survey array weighs 4,200 kg and everyone keeps telling me it's too heavy to fly. Prove them wrong. I need 140 metres for a clean look at the valley.",
    win: "Told them. The pictures are beautiful.",
    loss: "Close, but I can't photograph a valley from down there.",
    goals: [{ key: "h", min: 140 }],
    carry: ["p2"],
    xp: 70,
    rp: 20,
  },
  {
    id: observationContract,
    title: "Gentle Hands",
    from: "Dr. Ilan Okoro, Earth Observation",
    brief:
      "The Iris imager needs four seconds of clear view above 60 metres. Its mount is cracked, so limit the load while the engine is on. Plan the cutoff to leave enough time for the imager to work during the coast.",
    win: "Not one new crack. I may hug the engine.",
    loss: "That was no good for Iris. Gentle, but still high enough.",
    goals: [],
    carry: ["p1"],
    xp: 80,
    rp: 25,
  },
  {
    id: ascentContract,
    title: "Sprint",
    from: "Juno Reyes, Range Operations",
    brief:
      "Weather gives us a 36-second window. Clear 900 metres and hit 100 m/s, then touch down before the window closes. Fuel burns off as you climb and air drag fights back — plan your cutoff or call it live. Bring a bigger engine.",
    win: "Window's closed and we made it with time to spare.",
    loss: "Missed the window or fell short. Check your mass, drag, and cutoff.",
    goals: [],
    carry: [],
    xp: 150,
    rp: 50,
  },
  {
    id: "directors-flight",
    title: "The Director's Flight",
    from: "Director Amara Lind",
    brief:
      "I'm retiring, and the board wants to see who should replace me. Fly the Survey array under a Summit fairing past 570 metres. Every kilogram will matter.",
    win: "Well. I'd better clear my desk.",
    loss: "The board is patient. Once. Go again.",
    goals: [{ key: "h", min: 570 }],
    carry: ["p2", "b2"],
    xp: 200,
    rp: 0,
  },
];
export const bonus = { xp: 10, rp: 5 };

/** Parts for sale and the rank that unlocks each. Everything else is standard issue. */
export const store: Record<string, number> = {
  b2: 1,
  p2: 1,
  t2: 1,
  e3: 2,
  t3: 3,
  s3: 3,
};
const all = slots.flatMap((slot) =>
  catalog[slot].map((part) => ({ slot, part })),
);
export function lookup(id: string) {
  const found = all.find(({ part }) => part.id === id);
  if (!found) throw Error("Unknown part " + id);
  return found;
}

export type Report = {
  observation?: ObservationReport;
  ascent?: AscentReport;
  contract: string;
  design: Design;
  /** What the engine really delivered, in newtons. */
  thrust: number;
  outcome: "success" | "missed" | "aborted";
  predicted: number;
  t: number;
  h: number;
  v: number;
  a: number;
  accurate: boolean;
  xp: number;
  rp: number;
};
export type Career = {
  name: string;
  background: Background;
  /** Fixes how this career's engines and tests turn out. */
  seed: number;
  tests: Test[];
  design: Design;
  bought: string[];
  completed: string[];
  /** Contracts whose one-time prediction bonus has been earned. */
  bonuses: string[];
  log: Report[];
};
/** Assigned stack: too heavy for its engine, which suits the first contract only. */
export const issued: Design = {
  Body: "b1",
  Payload: "p1",
  Tank: "t1",
  Structure: "s2",
  Engine: "e2",
};
export function recruit(
  name: string,
  background: Background,
  seed = Math.floor(Math.random() * 1e9),
): Career {
  return {
    name: name.trim().slice(0, 24) || "Rookie",
    background,
    seed,
    tests: [],
    design: issued,
    bought: [],
    completed: [],
    bonuses: [],
    log: [],
  };
}
export function price(id: string, background: Background) {
  const { slot, part } = lookup(id);
  return backgrounds[background].slots.includes(slot)
    ? Math.ceil(part.cost * 0.75)
    : part.cost;
}
/** XP, points and rank are derived from history so a save cannot disagree with itself. */
export function standing(career: Career) {
  const done = contracts.filter((c) => career.completed.includes(c.id));
  const extra = career.bonuses.length;
  const xp = done.reduce((n, c) => n + c.xp, 0) + extra * bonus.xp;
  const spent = career.bought.reduce(
    (n, id) => n + price(id, career.background),
    0,
  );
  return {
    xp,
    rp: done.reduce((n, c) => n + c.rp, 0) + extra * bonus.rp - spent,
    rank: ranks.filter((r) => xp >= r.xp).length - 1,
  };
}
export const owns = (career: Career, id: string) =>
  !(id in store) || career.bought.includes(id);
export function isOpen(career: Career, id: string) {
  const i = contracts.findIndex((c) => c.id === id);
  return i === 0 || (i > 0 && career.completed.includes(contracts[i - 1].id));
}
export function buy(career: Career, id: string): Career {
  const { rp, rank } = standing(career);
  if (owns(career, id) || rank < store[id] || rp < price(id, career.background))
    return career;
  return { ...career, bought: [...career.bought, id] };
}
/** Full refund, so an early purchase can never leave a career stuck. */
export function giveBack(career: Career, id: string): Career {
  if (Object.values(career.design).includes(id)) return career;
  return { ...career, bought: career.bought.filter((b) => b !== id) };
}
/** Why this design cannot launch on this contract. Empty when it can. */
export function blockers(career: Career, contract: Contract) {
  const { issue, parts } = assemble(career.design);
  const found = issue ? [issue] : [];
  for (const p of parts)
    if (!owns(career, p.id)) found.push(`${p.name} isn't in your workshop.`);
  for (const id of contract.carry)
    if (!parts.some((p) => p.id === id))
      found.push(`This contract requires the ${lookup(id).part.name}.`);
  return found;
}
export const meets = ({ key, min, max }: Goal, r: Record<Reading, number>) =>
  (min === undefined || r[key] >= min) && (max === undefined || r[key] <= max);
export function describe({ key, min, max }: Goal) {
  const [name, unit] = readings[key];
  if (key === "h" && max === 0) return "Stay on the pad for the full 10 s";
  return `${name}: ${min === undefined ? "at most " + max : "at least " + min} ${unit}`;
}
/** Rank that opens the test stand. */
export const standRank = 1;
/** Mara watches over launches until this rank. */
const soloRank = 2;

const engineBench = (career: Career, contract: string) =>
  bench(career.seed, career.tests, contract, career.design.Engine);
/** What will really fly. Never show its thrust before the flight. */
export function flightScenario(career: Career, contract: Contract): Scenario {
  const { mass } = assemble(career.design).scenario;
  return validate(mass, engineBench(career, contract.id).thrust);
}
/** Full vehicle parameters for variable-mass + drag flights. */
export function flightVehicle(
  career: Career,
  contract: Contract,
): AscentVehicle {
  const built = assemble(career.design);
  return {
    mass: built.scenario.mass,
    thrust: engineBench(career, contract.id).thrust,
    propellant: built.propellant,
    burnRate: built.burnRate,
    dragArea: built.dragArea,
  };
}
/** The best the player can know about the fitted engine's thrust. */
export function knownThrust(career: Career, contract: Contract): Estimate {
  const { samples, thrust } = engineBench(career, contract.id);
  const engine = career.design.Engine;
  const flown = career.log.some(
    (r) =>
      r.contract === contract.id &&
      r.design.Engine === engine &&
      r.thrust === thrust &&
      (r.a > 0 || (r.ascent !== undefined && r.ascent.apogee > 0)),
  );
  return flown
    ? { thrust, error: 0, source: "flight" }
    : estimate(engine, samples);
}
export const firingsLeft = (career: Career, contract: Contract) =>
  allowance - career.tests.filter((x) => x.contract === contract.id).length;
export function test(
  career: Career,
  contract: Contract,
  burn: number,
  limit: number,
): Career {
  if (standing(career).rank < standRank || firingsLeft(career, contract) < 1)
    return career;
  const engine = career.design.Engine;
  return {
    ...career,
    tests: [...career.tests, { contract: contract.id, engine, burn, limit }],
  };
}
/** Mara asks once when no engine within its label's spread could do the job. */
export function doubtful(
  career: Career,
  contract: Contract,
  cutoff = defaultCutoff,
) {
  if (standing(career).rank >= soloRank) return false;
  const { mass } = assemble(career.design).scenario;
  const label = labelThrust(career.design.Engine);
  if (contract.id === observationContract) {
    const strongestSafe = Math.min(label * (1 + spread), loadLimit * mass);
    if (strongestSafe < label * (1 - spread)) return true;
    const trajectory = observationTrajectory(
      validate(mass, strongestSafe),
      cutoff,
    );
    return trajectory.metrics(trajectory.endTime).observed < observationMinimum;
  }
  return ![-1, -0.5, 0, 0.5, 1].some((k) => {
    const { a } = forces(validate(mass, label * (1 + k * spread)));
    return contract.goals.every((g) => meets(g, { a, v: a * 10, h: a * 50 }));
  });
}
/** Within tolerance of the measured altitude, or within 1 m when it is near zero. */
export const isAccurate = (
  predicted: number,
  measured: number,
  tolerance: number,
) => Math.abs(predicted - measured) <= Math.max(1, measured * tolerance);

const same = (a: Design, b: Design) => slots.every((s) => a[s] === b[s]);
/** Turns a finished flight into a report and the career that results from it. */
export function settle(
  career: Career,
  contract: Contract,
  flight: Flight,
  predicted: number,
): { career: Career; report: Report } {
  const { t, h, v } = flight.snapshot;
  const { a } = forces(flight.scenario);
  const finished = flight.status === "Complete";
  const observation = flight.observation;
  const ascent = flight.ascent;
  const matched =
    contract.id === observationContract
      ? !!observation && observationPass(observation)
      : contract.id === ascentContract
        ? !!ascent && ascentPass(ascent, t)
        : contract.goals.every((g) => meets(g, { h, v, a }));
  const measured = ascent?.apogee ?? observation?.apogee ?? h;
  const outcome = !finished ? "aborted" : matched ? "success" : "missed";
  const accurate =
    finished &&
    isAccurate(predicted, measured, backgrounds[career.background].tolerance);
  // Mass and thrust fix the answer, so a stack flown before is no longer a prediction.
  const { mass, thrust } = flight.scenario;
  const seen = career.log.some(
    (r) =>
      r.contract === contract.id &&
      r.thrust === thrust &&
      assemble(r.design).scenario.mass === mass &&
      (ascent
        ? r.ascent?.cutoffTick === ascent.cutoffTick &&
          r.ascent?.burnoutTick === ascent.burnoutTick &&
          same(r.design, career.design)
        : observation
          ? r.observation?.cutoffTick === observation.cutoffTick
          : !r.observation && !r.ascent),
  );
  const first =
    outcome === "success" && !career.completed.includes(contract.id);
  const earned =
    outcome === "success" &&
    accurate &&
    !seen &&
    !career.bonuses.includes(contract.id);
  const report: Report = {
    ...(observation ? { observation } : {}),
    ...(ascent ? { ascent } : {}),
    contract: contract.id,
    design: career.design,
    thrust,
    outcome,
    predicted,
    t,
    h,
    v,
    a,
    accurate,
    xp: (first ? contract.xp : 0) + (earned ? bonus.xp : 0),
    rp: (first ? contract.rp : 0) + (earned ? bonus.rp : 0),
  };
  // Keep the newest 30, plus one flight of every distinct stack on each
  // contract so "seen" holds.
  const log = [report, ...career.log].filter(
    (r, i, list) =>
      i < 30 ||
      list.findIndex(
        (x) =>
          x.contract === r.contract &&
          same(x.design, r.design) &&
          x.thrust === r.thrust &&
          x.observation?.cutoffTick === r.observation?.cutoffTick &&
          x.ascent?.cutoffTick === r.ascent?.cutoffTick,
      ) === i,
  );
  return {
    report,
    career: {
      ...career,
      completed: first ? [...career.completed, contract.id] : career.completed,
      bonuses: earned ? [...career.bonuses, contract.id] : career.bonuses,
      log,
    },
  };
}
