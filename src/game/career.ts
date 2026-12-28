import { assemble, catalog, slots, type Design } from "./catalog";
import { profileOf, timeAbove, type Profile } from "./ascent";
import { validate, type Scenario } from "./domain";
import { Flight } from "./flight";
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

type Reading = "h" | "v" | "a" | "burn" | "above";
export const readings: Record<Reading, [name: string, unit: string]> = {
  h: ["Peak altitude", "m"],
  v: ["Top speed", "m/s"],
  a: ["Peak acceleration", "m/s²"],
  burn: ["Engine burn", "s"],
  above: ["Time above", "s"],
};
/** "above" goals also name the altitude, in metres. */
type Goal = { key: Reading; min?: number; max?: number; at?: number };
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
      "First day, so let's keep it on the ground. Run the engine for at least 20 seconds without the rocket leaving my pad. Careful: it gets lighter as it burns. Set a cutoff.",
    win: "Pad's still here. So are you. Good start.",
    loss: "I asked for one thing, and it was the pad.",
    goals: [
      { key: "burn", min: 20 },
      { key: "h", max: 0 },
    ],
    carry: [],
    xp: 40,
    rp: 10,
  },
  {
    id: "first-flight",
    title: "First Flight",
    from: "Mara Voss, Test Stand Lead",
    brief:
      "Pad survived. Now I want one in the air, and I mean properly: past 1,000 metres. The engine you just burned can't do that, so visit the hangar first.",
    win: "That's how it's done. Try not to look so surprised.",
    loss: "Not high enough. Check what you're lifting, and with what.",
    goals: [{ key: "h", min: 1000 }],
    carry: [],
    xp: 60,
    rp: 20,
  },
  {
    id: "ceiling",
    title: "Ceiling",
    from: "Juno Reyes, Range Operations",
    brief:
      "Air traffic gave us a slot between 1,000 and 1,600 metres, and not a metre more. Your rocket goes much higher than that, so you'll have to stop the engine in time.",
    win: "Inside the slot. Air traffic didn't even call.",
    loss: "Outside the slot. That's a phone call I didn't want.",
    goals: [
      { key: "h", min: 1000 },
      { key: "h", max: 1600 },
    ],
    carry: [],
    xp: 50,
    rp: 15,
  },
  {
    id: "heavy-eyes",
    title: "Heavy Eyes",
    from: "Dr. Ilan Okoro, Earth Observation",
    brief:
      "My Survey array weighs 4,200 kg and everyone keeps telling me it's too heavy to fly. Prove them wrong. I need 1,800 metres for a clean look at the valley.",
    win: "Told them. The pictures are beautiful.",
    loss: "Close, but I can't photograph a valley from down there.",
    goals: [{ key: "h", min: 1800 }],
    carry: ["p2"],
    xp: 70,
    rp: 20,
  },
  {
    id: "gentle-hands",
    title: "Gentle Hands",
    from: "Dr. Ilan Okoro, Earth Observation",
    brief:
      "The Iris imager has a cracked mount. Keep acceleration at 4.5 m/s² or less, but still clear 1,000 metres. A rocket pushes harder as its tanks empty, so think about when to stop.",
    win: "Not one new crack. I may hug the engine.",
    loss: "That was no good for Iris. Gentle, but still high enough.",
    goals: [
      { key: "h", min: 1000 },
      { key: "a", max: 4.5 },
    ],
    carry: ["p1"],
    xp: 80,
    rp: 25,
  },
  {
    id: "hang-time",
    title: "Hang Time",
    from: "Dr. Sefa Mensah, Atmospheric Sampling",
    brief:
      "My sampler needs clean air above 2,000 metres for 100 seconds in total, going up and coming down. The chute buys you time on the way down, so climb high.",
    win: "Every filter is full. Lovely, dirty air.",
    loss: "The filters are half empty. I need longer up there.",
    goals: [{ key: "above", at: 2000, min: 100 }],
    carry: [],
    xp: 60,
    rp: 20,
  },
  {
    id: "sprint",
    title: "Sprint",
    from: "Juno Reyes, Range Operations",
    brief:
      "Weather gives us one short window. I need a rocket that tops 220 m/s and climbs past 4,500 metres. Bring your biggest engine and enough to feed it.",
    win: "Window's closed and we made it with time to spare.",
    loss: "Too slow or too low. The weather won't wait for us.",
    goals: [
      { key: "v", min: 220 },
      { key: "h", min: 4500 },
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
      "I'm retiring, and the board wants to see who should replace me. Fly the Survey array under a Summit fairing past 3,800 metres. Every kilogram will matter.",
    win: "Well. I'd better clear my desk.",
    loss: "The board is patient. Once. Go again.",
    goals: [{ key: "h", min: 3800 }],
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
  /** What the engine really delivered, in newtons. */
  thrust: number;
  /** Planned engine stop in seconds, if there was one. */
  cutoff?: number;
  /** The engine was stopped by hand during the flight. */
  manual: boolean;
  outcome: "success" | "missed" | "aborted";
  predicted: number;
  /** Flight time, peak altitude, top speed and peak acceleration. */
  t: number;
  h: number;
  v: number;
  a: number;
  /** Seconds the engine burned. */
  burn: number;
  /** Seconds above the contract's "above" altitude, if it has one. */
  above?: number;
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
type Results = Record<Exclude<Reading, "above">, number> & { above?: number };
export function meets({ key, min, max }: Goal, r: Results) {
  const x = r[key] ?? 0;
  return (min === undefined || x >= min) && (max === undefined || x <= max);
}
/** Short name of a goal's reading, such as "Time above 2,000 m". */
export function goalName({ key, at }: Goal) {
  const [name] = readings[key];
  return key === "above" ? `${name} ${at?.toLocaleString("en")} m` : name;
}
export function describe(goal: Goal) {
  const { key, min, max } = goal;
  if (key === "h" && max === 0) return "Never leave the pad";
  const unit = readings[key][1];
  const n = (min ?? max)!.toLocaleString("en");
  return `${goalName(goal)}: ${min === undefined ? "at most " + n : "at least " + n} ${unit}`;
}
/** The "above" altitude a contract measures, if any. */
export const aboveAt = (contract: Contract) =>
  contract.goals.find((g) => g.key === "above")?.at;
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
export const flightProfile = (career: Career, cutoff?: number): Profile =>
  profileOf(career.design, cutoff);
/** A whole flight, run at once. Used for checks, never shown as a forecast. */
export function simulate(scenario: Scenario, profile: Profile, hz = 120) {
  const flight = new Flight(scenario, hz, profile);
  flight.start();
  flight.finish();
  return flight;
}
/** What a finished flight measured, for the contract's goals. */
export function results(flight: Flight, at?: number): Results {
  return {
    h: flight.peak,
    v: flight.topSpeed,
    a: flight.peakAcceleration,
    burn: flight.engineStop?.t ?? (flight.burning ? flight.snapshot.t : 0),
    ...(at === undefined ? {} : { above: timeAbove(flight.history, at) }),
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
      r.a > 0,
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
/**
 * Mara asks once when no engine within its label's spread could do the job,
 * whatever cutoff the player chose. A coarse step keeps this quick on phones.
 */
export function doubtful(career: Career, contract: Contract) {
  if (standing(career).rank >= soloRank) return false;
  const { mass } = assemble(career.design).scenario;
  const label = labelThrust(career.design.Engine);
  const at = aboveAt(contract);
  const full = profileOf(career.design);
  const burn = full.propellant / (label / 2000);
  const cutoffs = [
    undefined,
    ...Array.from({ length: 40 }, (_, i) => ((i + 1) * burn) / 40),
  ];
  return ![-1, 0, 1].some((k) =>
    cutoffs.some((cutoff) => {
      const scenario = validate(mass, label * (1 + k * spread));
      const flight = simulate(scenario, profileOf(career.design, cutoff), 20);
      const r = results(flight, at);
      return contract.goals.every((g) => meets(g, r));
    }),
  );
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
  manual = false,
): { career: Career; report: Report } {
  const at = aboveAt(contract);
  const r = results(flight, at);
  const { h, v, a, burn } = r;
  const { t } = flight.snapshot;
  const finished = flight.status === "Complete";
  const outcome = !finished
    ? "aborted"
    : contract.goals.every((g) => meets(g, r))
      ? "success"
      : "missed";
  // A hand on the cutoff can steer the peak onto the call, so only a
  // hands-off flight can earn the prediction bonus.
  const accurate =
    finished &&
    !manual &&
    isAccurate(predicted, h, backgrounds[career.background].tolerance);
  // Mass, thrust and cutoff fix the answer, so a plan flown before is no
  // longer a prediction.
  const { mass, thrust } = flight.scenario;
  const cutoff = flight.profile?.cutoff;
  const seen = career.log.some(
    (r) =>
      r.contract === contract.id &&
      r.thrust === thrust &&
      r.cutoff === cutoff &&
      assemble(r.design).scenario.mass === mass,
  );
  const first =
    outcome === "success" && !career.completed.includes(contract.id);
  const earned =
    outcome === "success" &&
    accurate &&
    !seen &&
    !career.bonuses.includes(contract.id);
  const report: Report = {
    contract: contract.id,
    design: career.design,
    thrust,
    ...(cutoff === undefined ? {} : { cutoff }),
    manual,
    outcome,
    predicted,
    t,
    h,
    v,
    a,
    burn,
    ...(r.above === undefined ? {} : { above: r.above }),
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
        (x) => x.contract === r.contract && same(x.design, r.design),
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
