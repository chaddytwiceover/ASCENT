import { validate } from "./game/domain";
import {
  flightHz,
  loadLimit,
  observationFloor,
  observationMinimum,
  observationTrajectory,
} from "./game/observation";
import { useEffect, useRef } from "react";
import { CallChart, Portrait, RankBand } from "./art";
import { num } from "./format";
import { assemble } from "./game/catalog";
import {
  backgrounds,
  describe,
  lookup,
  meets,
  ranks,
  readings,
  standing,
  standRank,
  type Career,
  type Contract,
  type Report,
} from "./game/career";
import { labelThrust } from "./game/stand";
import { Shell } from "./Shell";

function reason(r: Report) {
  const { mass } = assemble(r.design).scenario;
  const weight = mass * 9.81;
  if (!r.a)
    return `Thrust never beat the rocket's ${num(weight)} N weight, so the pad held it in place.`;
  return `Thrust beat weight by ${num(r.thrust - weight)} N. Spread over ${num(mass)} kg, that is ${num(r.a, 2)} m/s² for ${num(r.t, 1)} seconds.`;
}
function engineNews(r: Report) {
  if (!r.a) return "";
  const off = (r.thrust / labelThrust(r.design.Engine) - 1) * 100;
  const name = lookup(r.design.Engine).part.name;
  return Math.abs(off) < 0.05
    ? `This ${name} matched its label.`
    : `This ${name} gave ${num(r.thrust)} N, ${num(Math.abs(off), 1)}% ${off > 0 ? "over" : "under"} its label.`;
}
export function Debrief({
  report,
  contract,
  career,
  retry,
}: {
  report: Report;
  contract: Contract;
  /** The career after this flight was settled. */
  career: Career;
  retry: () => void;
}) {
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    title.current?.focus();
    scrollTo(0, 0);
  }, []);
  const { xp, rank } = standing(career);
  const promoted = xp - report.xp < ranks[rank].xp;
  const next = ranks[rank + 1];
  const observation = report.observation;
  const measured = observation?.apogee ?? report.h;
  const miss = Math.abs(report.predicted - measured);
  const effective =
    observation?.cutoffTick != null
      ? observation.cutoffTick / flightHz
      : undefined;
  const mass = assemble(report.design).scenario.mass;
  const path =
    observation &&
    observationTrajectory(
      validate(mass, report.thrust),
      effective ?? observation.plannedCutoff,
    );
  const previous =
    observation &&
    career.log.find(
      (r) => r !== report && r.contract === report.contract && r.observation,
    );
  const prior = previous && previous.observation;
  const checks = observation
    ? [
        {
          label: `At or above ${observationFloor} m for at least ${observationMinimum} s`,
          value: num(observation.observed, 2) + " s",
          met: observation.observed >= observationMinimum,
        },
        {
          label: `Peak imager load at most ${loadLimit} m/s²`,
          value: num(observation.peakLoad, 2) + " m/s²",
          met: observation.peakLoad <= loadLimit,
        },
      ]
    : [];
  const won = report.outcome === "success";
  const flew = report.outcome !== "aborted";
  const tolerance = backgrounds[career.background].tolerance * 100;
  const goal = contract.goals.find((g) => g.key === "h");
  return (
    <Shell at="" career>
      <main className="page debrief">
        <section>
          <h1 ref={title} tabIndex={-1}>
            {!flew
              ? "Flight aborted"
              : miss < 0.05
                ? "Spot on"
                : `You were ${num(miss, 1)} m off`}
          </h1>
          <p className="lead">
            {won ? (
              <b className="st ok">✓ Contract met</b>
            ) : flew ? (
              <b className="st no">✕ Contract missed</b>
            ) : (
              <b className="st wa">▲ No result</b>
            )}{" "}
            Called {num(report.predicted, 1)} m.{" "}
            {observation ? "Apogee" : "Flown altitude"} {num(measured, 1)} m.
          </p>
          <div className="sheet">
            <CallChart
              call={report.predicted}
              a={report.a}
              t={report.t}
              goal={observation ? observationFloor : (goal?.min ?? goal?.max)}
              most={!observation && goal?.min === undefined}
              trajectory={
                path
                  ? {
                      altitude: (t) => path.reading(t).h,
                      peakTime: path.apexTime,
                      cutoff: effective,
                    }
                  : undefined
              }
            />
          </div>
        </section>
        <aside>
          {promoted && (
            <section className="promoted">
              <RankBand rank={rank} width={40} height={130} />
              <div>
                <h2>Promoted to {ranks[rank].name}</h2>
                <p>
                  {rank === standRank
                    ? "The test stand is open to you. Fire an engine before you fly it and you'll know what it really gives."
                    : rank === ranks.length - 1
                      ? "The office is yours."
                      : "New parts are waiting in the hangar."}
                </p>
              </div>
            </section>
          )}
          {flew && (
            <>
              <h2>Terms</h2>
              <ul className="terms">
                {checks.map(({ label, value, met }) => (
                  <li key={label}>
                    <span>{label}</span>
                    <b>{value}</b>
                    <b className={met ? "st ok" : "st no"}>
                      {met ? "✓ Met" : "✕ Missed"}
                    </b>
                  </li>
                ))}
                {contract.goals.map((g) => (
                  <li key={g.key}>
                    <span>{describe(g)}</span>
                    <b>
                      {num(report[g.key], 1)} {readings[g.key][1]}
                    </b>
                    {meets(g, report) ? (
                      <b className="st ok">✓ Met</b>
                    ) : (
                      <b className="st no">✕ Missed</b>
                    )}
                  </li>
                ))}
                <li>
                  <span>Your call, within {tolerance}%</span>
                  <b>
                    {measured > 0
                      ? `${num((miss / measured) * 100, 1)}% off`
                      : `${num(miss, 1)} m off`}
                  </b>
                  {report.accurate ? (
                    <b className="st ok">✓ Close</b>
                  ) : (
                    <b className="st wa">▲ Wide</b>
                  )}
                </li>
              </ul>
              <p>
                {observation
                  ? observation.end === "timeout"
                    ? "The flight reached the time limit before landing."
                    : observation.end === "grounded"
                      ? "The stack stayed on the pad. Thrust did not exceed weight."
                      : !checks[1].met
                        ? "The load peaked during the burn. Try more mass or less thrust."
                        : !checks[0].met
                          ? "The imager ran out of time above the floor. Try a later cutoff."
                          : "Iris completed the observation without exceeding its load limit."
                  : reason(report)}{" "}
                {engineNews(report)}
              </p>
              <Portrait from={contract.from} size={48} />
              <blockquote>“{won ? contract.win : contract.loss}”</blockquote>
            </>
          )}
          {observation && (
            <section aria-label="Attempt comparison">
              <h2>Attempt comparison</h2>
              <p>
                Planned cutoff {num(observation.plannedCutoff, 2)} s.{" "}
                {effective === undefined
                  ? "Engine cutoff was never reached."
                  : `Actual cutoff ${num(effective, 2)} s.`}
              </p>
              {previous && prior ? (
                <dl className="observation-comparison">
                  <div>
                    <dt>Previous stack</dt>
                    <dd>
                      {num(assemble(previous.design).scenario.mass)} kg ·{" "}
                      {lookup(previous.design.Engine).part.name}
                    </dd>
                  </div>
                  <div>
                    <dt>Current stack</dt>
                    <dd>
                      {num(mass)} kg · {lookup(report.design.Engine).part.name}
                    </dd>
                  </div>
                  <div>
                    <dt>Observation time (previous → current)</dt>
                    <dd>
                      {num(prior.observed, 2)} → {num(observation.observed, 2)}{" "}
                      s
                    </dd>
                  </div>
                  <div>
                    <dt>Peak load (previous → current)</dt>
                    <dd>
                      {num(prior.peakLoad, 2)} → {num(observation.peakLoad, 2)}{" "}
                      m/s²
                    </dd>
                  </div>
                  <div>
                    <dt>Previous actual cutoff</dt>
                    <dd>
                      {prior.cutoffTick === null
                        ? "Not reached"
                        : num(prior.cutoffTick / flightHz, 2) + " s"}
                    </dd>
                  </div>
                </dl>
              ) : (
                <p>
                  First observation attempt. The next debrief will compare its
                  results with this run.
                </p>
              )}
            </section>
          )}
          {report.xp > 0 && (
            <section className="badge earned">
              {!promoted && <RankBand rank={rank} width={30} height={100} />}
              <div>
                <p className="pay">
                  <b>+{report.xp} XP</b>
                  {report.rp > 0 && <b>+{report.rp} RP</b>}
                </p>
                <progress
                  aria-label="Progress to next rank"
                  max={next ? next.xp - ranks[rank].xp : 1}
                  value={next ? xp - ranks[rank].xp : 1}
                />
                <p>
                  {next
                    ? `${xp} XP. ${next.xp - xp} more to ${next.name}.`
                    : `${xp} XP. Top rank.`}
                </p>
              </div>
            </section>
          )}
          <div className="pair">
            <button className={won ? "" : "go"} onClick={retry}>
              {won ? "Fly again" : "Revise and retry"}
            </button>
            <a className={won ? "button go" : "button"} href="#">
              Back to hub
            </a>
          </div>
        </aside>
      </main>
    </Shell>
  );
}
