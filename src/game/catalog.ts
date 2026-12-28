import { forces, validate } from "./domain";
export const version = 1;
export const slots = [
  "Body",
  "Payload",
  "Tank",
  "Structure",
  "Engine",
] as const;
type Slot = (typeof slots)[number];
function part(
  id: string,
  name: string,
  mass: number,
  cost: number,
  height: number,
  color: string,
  lesson: string,
  tag = "Universal",
  thrust = 0,
) {
  return { id, name, mass, cost, height, color, lesson, tag, thrust };
}
export const catalog = {
  Body: [
    part(
      "b1",
      "Arc fairing",
      1800,
      5,
      1.65,
      "#ffffff",
      "A light shell reduces the weight the engine must overcome.",
    ),
    part(
      "b2",
      "Summit fairing",
      2600,
      8,
      2,
      "#51769a",
      "A taller shell adds mass without changing thrust.",
    ),
  ],
  Payload: [
    part(
      "p1",
      "Iris imager",
      1200,
      8,
      0.8,
      "#183555",
      "The instrument contributes to the total mass.",
    ),
    part(
      "p2",
      "Survey array",
      4200,
      16,
      1.3,
      "#df8429",
      "Compare acceleration with an extra 3,000 kg on board.",
    ),
  ],
  Tank: [
    part(
      "t1",
      "Glacier cell",
      11000,
      14,
      3.4,
      "#e0edf3",
      "The tank includes a fixed simulated resource load.",
    ),
    part(
      "t2",
      "Aurora cell",
      16000,
      20,
      4,
      "#ef8a36",
      "More stored mass reduces acceleration in this constant-mass test.",
    ),
    part(
      "t3",
      "Frost cell",
      7000,
      24,
      2.6,
      "#9fd3e6",
      "Carrying 4,000 kg less than the Glacier cell raises acceleration.",
    ),
  ],
  Structure: [
    part(
      "s1",
      "Vector frame",
      2000,
      9,
      1,
      "#304667",
      "This frame accepts both module classes.",
      "Dual",
    ),
    part(
      "s2",
      "Lite frame",
      1000,
      4,
      0.7,
      "#8e9fa9",
      "This lighter frame accepts only the compact engine.",
      "Compact",
    ),
    part(
      "s3",
      "Halo frame",
      1200,
      20,
      0.9,
      "#c9a85c",
      "A light frame that still accepts both module classes.",
      "Dual",
    ),
  ],
  Engine: [
    part(
      "e1",
      "Pulse 300",
      4000,
      19,
      1.35,
      "#26364b",
      "Provides a constant virtual force of 300,000 N.",
      "Standard",
      300000,
    ),
    part(
      "e2",
      "Pulse 150",
      3000,
      10,
      1,
      "#676f79",
      "With less force, check whether thrust still exceeds weight.",
      "Compact",
      150000,
    ),
    part(
      "e3",
      "Pulse 450",
      5500,
      35,
      1.6,
      "#5a2f3f",
      "Extra force costs 1,500 kg more than Pulse 300. Check the net gain.",
      "Standard",
      450000,
    ),
  ],
};
export type Design = Record<Slot, string>;
export const initial: Design = {
  Body: "b1",
  Payload: "p1",
  Tank: "t1",
  Structure: "s1",
  Engine: "e1",
};
export function assemble(design: Design) {
  const parts = slots.map((slot) => {
    const selected = catalog[slot].find((p) => p.id === design[slot]);
    if (!selected) throw Error("Unknown " + slot + " selection");
    return selected;
  });
  const [, , , frame, engine] = parts;
  const issue =
    frame.tag !== "Dual" && frame.tag !== engine.tag
      ? `${frame.name} only takes compact engines. Choose a dual frame for ${engine.name}.`
      : "";
  const scenario = validate(
    parts.reduce((sum, p) => sum + p.mass, 0),
    engine.thrust,
  );
  return {
    parts,
    issue,
    scenario,
    ...forces(scenario),
    cost: parts.reduce((sum, p) => sum + p.cost, 0),
  };
}
export type Stack = ReturnType<typeof assemble>["parts"];
