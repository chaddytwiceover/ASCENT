type SI<U extends string> = number & { readonly unit: U };
export type Scenario = Readonly<{ mass: SI<"kg">; thrust: SI<"N"> }>;
export const gravity = 9.81;
export function validate(mass: number, thrust: number): Scenario {
  if (!Number.isFinite(mass) || mass < 1 || mass > 1e7)
    throw Error("Enter a mass from 1 to 10,000,000 kg.");
  if (!Number.isFinite(thrust) || thrust < 0 || thrust > 1e8)
    throw Error("Enter thrust from 0 to 100,000,000 N.");
  return Object.freeze({ mass, thrust }) as Scenario;
}
export function forces({ mass, thrust }: Scenario) {
  const weight = mass * gravity;
  return {
    weight,
    ratio: thrust / weight,
    a: Math.max(0, (thrust - weight) / mass),
  };
}
export function sample(t: number, h: number, v: number, a: number) {
  if (![t, h, v, a].every(Number.isFinite) || h < 0)
    throw Error("Invalid flight state");
  return Object.freeze({
    t: t as SI<"s">,
    h: h as SI<"m">,
    v: v as SI<"m/s">,
    a: a as SI<"m/s²">,
  });
}
export type Snapshot = ReturnType<typeof sample>;
