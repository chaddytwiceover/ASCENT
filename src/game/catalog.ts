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
  propellant = 0,
  burnRate = 0,
  dragArea = 0,
) {
  return {
    id,
    name,
    mass,
    cost,
    height,
    color,
    lesson,
    tag,
    thrust,
    propellant,
    burnRate,
    dragArea,
  };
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
      "Universal",
      0,
      0,
      0,
      2,
    ),
    part(
      "b2",
      "Summit fairing",
      2600,
      8,
      2,
      "#51769a",
      "A taller, streamlined shell adds mass but cuts aerodynamic drag.",
      "Universal",
      0,
      0,
      0,
      0.75,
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
      "Carries 7,000 kg of burnable propellant inside an 11,000 kg wet tank.",
      "Universal",
      0,
      7000,
    ),
    part(
      "t2",
      "Aurora cell",
      16000,
      20,
      4,
      "#ef8a36",
      "Carries 11,000 kg of propellant, adding liftoff mass for longer burns.",
      "Universal",
      0,
      11000,
    ),
    part(
      "t3",
      "Frost cell",
      7000,
      24,
      2.6,
      "#9fd3e6",
      "A compact 7,000 kg tank holding 4,500 kg of propellant.",
      "Universal",
      0,
      4500,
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
      "Provides 300,000 N of thrust at 400 kg/s propellant flow.",
      "Standard",
      300000,
      0,
      400,
    ),
    part(
      "e2",
      "Pulse 150",
      3000,
      10,
      1,
      "#676f79",
      "Provides 150,000 N of thrust at 200 kg/s propellant flow.",
      "Compact",
      150000,
      0,
      200,
    ),
    part(
      "e3",
      "Pulse 450",
      5500,
      35,
      1.6,
      "#5a2f3f",
      "Provides 450,000 N of thrust at 600 kg/s propellant flow.",
      "Standard",
      450000,
      0,
      600,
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
  const [body, , tank, frame, engine] = parts;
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
    propellant: tank.propellant,
    burnRate: engine.burnRate,
    dragArea: body.dragArea,
    ...forces(scenario),
    cost: parts.reduce((sum, p) => sum + p.cost, 0),
  };
}
export type Stack = ReturnType<typeof assemble>["parts"];
