import { Lift, Workbench } from "./Assembly";
import { assemble } from "./game/catalog";
import {
  blockers,
  buy,
  giveBack,
  knownThrust,
  lookup,
  owns,
  price,
  ranks,
  standing,
  store,
  type Career,
  type Contract,
} from "./game/career";

export const sources = {
  label: "from the label",
  stand: "from the test stand",
  flight: "measured in flight",
};
export function Hangar({
  career,
  contract,
  update,
}: {
  career: Career;
  contract: Contract;
  update: (career: Career) => void;
}) {
  const { rp, rank } = standing(career);
  const { scenario, issue } = assemble(career.design);
  const { thrust, error, source } = knownThrust(career, contract);
  const problems = blockers(career, contract);
  return (
    <main className="page hangar">
      <div className="title">
        <h1>Hangar</h1>
        <p>
          Building for <b>{contract.title}</b>. You have <b>{rp} RP</b>.
        </p>
      </div>
      <Workbench
        design={career.design}
        rank={rank}
        offer={(id) => {
          if (owns(career, id)) {
            const loan =
              id in store && !Object.values(career.design).includes(id);
            const back = price(id, career.background);
            return {
              action: "Fit",
              note: id in store ? "In your workshop" : undefined,
              extra: loan && (
                <button
                  className="quiet"
                  aria-label={"Return " + lookup(id).part.name}
                  onClick={() => update(giveBack(career, id))}
                >
                  Return for {back} RP
                </button>
              ),
            };
          }
          const cost = price(id, career.background);
          const locked = rank < store[id];
          return {
            action: "Buy",
            blocked: locked || rp < cost,
            note: locked
              ? "Opens at " + ranks[store[id]].name
              : rp < cost
                ? `${cost} RP, ${cost - rp} short`
                : `Buy for ${cost} RP`,
          };
        }}
        pick={(design, id) => update({ ...buy(career, id), design })}
      >
        <Lift
          thrust={thrust}
          error={error}
          source={sources[source]}
          mass={scenario.mass}
        />
        {problems.map((p) => (
          <p key={p} role="status" className="st no">
            ✕ {p}
          </p>
        ))}
        {issue ? (
          <button className="go" disabled>
            Go to the pad
          </button>
        ) : (
          <a className="button go" href={"#" + contract.id}>
            Go to the pad
          </a>
        )}
      </Workbench>
    </main>
  );
}
