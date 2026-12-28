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
  const miss = Math.abs(report.predicted - report.h);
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
            Called {num(report.predicted, 1)} m, flew {num(report.h, 1)} m.
          </p>
          <div className="sheet">
            <CallChart
              call={report.predicted}
              a={report.a}
              t={report.t}
              goal={goal?.min ?? goal?.max}
              most={goal?.min === undefined}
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
                    {report.h > 0
                      ? `${num((miss / report.h) * 100, 1)}% off`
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
                {reason(report)} {engineNews(report)}
              </p>
              <Portrait from={contract.from} size={48} />
              <blockquote>“{won ? contract.win : contract.loss}”</blockquote>
            </>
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
