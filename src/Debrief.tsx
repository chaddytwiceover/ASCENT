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
import type { Snapshot } from "./game/domain";
import { labelThrust } from "./game/stand";
import { Shell } from "./Shell";

function reason(r: Report, stop?: Snapshot) {
  const { mass } = assemble(r.design).scenario;
  const weight = mass * 9.81;
  const how = r.manual
    ? "you stopped it by hand"
    : r.cutoff !== undefined && r.burn >= r.cutoff - 1e-6
      ? "your cutoff stopped it"
      : "the tank ran dry";
  if (!r.burn) return "The engine never lit.";
  const burned = `The engine burned for ${num(r.burn, 1)} s before ${how}.`;
  if (!r.a)
    return `${burned} Thrust never beat the rocket's ${num(weight)} N weight, so the pad held it in place.`;
  const coast =
    stop && r.h > stop.h
      ? ` It was at ${num(stop.h)} m and ${num(stop.v)} m/s then, and coasted the last ${num(r.h - stop.h)} m.`
      : "";
  return `${burned}${coast} The push peaked at ${num(r.a, 1)} m/s² as the tank emptied, and top speed was ${num(r.v)} m/s.`;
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
  path,
  stop,
}: {
  report: Report;
  /** The flight just flown, for the chart. */
  path: readonly { t: number; h: number }[];
  stop?: Snapshot;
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
  const goals = contract.goals.filter((g) => g.key === "h" && g.max !== 0);
  const goal = goals.find((g) => g.min !== undefined) ?? goals[0];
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
            Called {num(report.predicted, 1)} m, peaked at {num(report.h, 1)} m.
          </p>
          <div className="sheet">
            <CallChart
              call={report.predicted}
              path={path}
              stop={stop?.t}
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
                {contract.goals.map((g, i) => (
                  <li key={i}>
                    <span>{describe(g)}</span>
                    <b>
                      {num(report[g.key] ?? 0, 1)} {readings[g.key][1]}
                    </b>
                    {meets(g, report) ? (
                      <b className="st ok">✓ Met</b>
                    ) : (
                      <b className="st no">✕ Missed</b>
                    )}
                  </li>
                ))}
                <li>
                  <span>
                    {report.manual
                      ? "Your call. No bonus after a cut by hand"
                      : `Your call, within ${tolerance}%`}
                  </span>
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
                {reason(report, stop)} {engineNews(report)}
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
