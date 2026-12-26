import { assemble, catalog, slots, type Design } from "./catalog";
import { forces } from "./domain";
import type { Flight } from "./flight";

export const ranks = [
  { name: "Engineering Intern", xp: 0 },
  { name: "Junior Scientist", xp: 100 },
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
      "My Survey array weighs 4,200 kg and everyone keeps telling me it's too heavy to fly. Prove them wrong. I need 150 metres for a clean look at the valley.",
    goals: [{ key: "h", min: 150 }],
    carry: ["p2"],
    xp: 70,
    rp: 20,
  },
  {
    id: "gentle-hands",
    title: "Gentle Hands",
    from: "Dr. Ilan Okoro, Earth Observation",
    brief:
      "The Iris imager has a cracked mount and no time for repairs. Keep acceleration at 3 m/s² or less, but still clear 100 metres. Yes, extra weight is allowed.",
    goals: [
      { key: "h", min: 100 },
      { key: "a", max: 3 },
    ],
    carry: ["p1"],
    xp: 80,
    rp: 25,
  },
  {
    id: "sprint",
    title: "Sprint",
    from: "Juno Reyes, Range Operations",
    brief:
      "Weather gives us one short window. I need a rocket past 500 metres in 10 seconds and moving at 100 m/s or better. Bring a bigger engine.",
    goals: [
      { key: "h", min: 500 },
      { key: "v", min: 100 },
    ],
    carry: [],
    xp: 150,
    rp: 50,
  },
  {
    id: "directors-flight",
    title: "The Director's Flight",
    from: "Director Amara Lind",
    brief:
      "I'm retiring, and the board wants to see who should replace me. Fly the Survey array under a Summit fairing past 600 metres. Every kilogram will matter.",
    goals: [{ key: "h", min: 600 }],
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
  contract: string;
  design: Design;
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
export function recruit(name: string, background: Background): Career {
  return {
    name: name.trim().slice(0, 24) || "Rookie",
    background,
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
  const outcome = !finished
    ? "aborted"
    : contract.goals.every((g) => meets(g, { h, v, a }))
      ? "success"
      : "missed";
  const accurate =
    finished &&
    isAccurate(predicted, h, backgrounds[career.background].tolerance);
  // Mass and thrust fix the answer, so a stack flown before is no longer a prediction.
  const { mass, thrust } = flight.scenario;
  const seen = career.log.some((r) => {
    const old = assemble(r.design).scenario;
    return old.mass === mass && old.thrust === thrust;
  });
  const first =
    outcome === "success" && !career.completed.includes(contract.id);
  const earned = accurate && !seen && !career.bonuses.includes(contract.id);
  const report: Report = {
    contract: contract.id,
    design: career.design,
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
  // Keep the newest 30, plus one flight of every distinct stack so "seen" holds.
  const log = [report, ...career.log].filter(
    (r, i, list) =>
      i < 30 || list.findIndex((x) => same(x.design, r.design)) === i,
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
