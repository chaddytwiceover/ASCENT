import { useEffect, useRef } from "react";
import { assemble } from "./game/catalog";
import {
  describe,
  meets,
  ranks,
  readings,
  standing,
  type Career,
  type Contract,
  type Report,
} from "./game/career";

const n = (value: number, digits = 1) =>
  value.toLocaleString("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
function reason(r: Report) {
  const { scenario, weight } = assemble(r.design);
  const { mass, thrust } = scenario;
  if (!r.a)
    return `Thrust of ${n(thrust, 0)} N never beat the rocket's ${n(weight, 0)} N weight, so the pad held it in place.`;
  return `Thrust beat weight by ${n(thrust - weight, 0)} N. Spread over ${n(mass, 0)} kg, that accelerated the rocket at ${n(r.a, 2)} m/s² to ${n(r.h)} m and ${n(r.v)} m/s in ${n(r.t)} s.`;
}
const titles = {
  success: "Contract complete",
  missed: "Objective missed",
  aborted: "Flight aborted",
};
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
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  const { xp, rank } = standing(career);
  const promoted = xp - report.xp < ranks[rank].xp;
  const miss = Math.abs(report.predicted - report.h);
  return (
    <dialog className="debrief" ref={dialog} aria-labelledby="debriefTitle">
      <h2 id="debriefTitle">{titles[report.outcome]}</h2>
      <p>{reason(report)}</p>
      {report.outcome !== "aborted" && (
        <>
          <table>
            <thead>
              <tr>
                <th>Objective</th>
                <th>Measured</th>
                <th>Result</th>
              </tr>
            </thead>
            <tbody>
              {contract.goals.map((g) => (
                <tr key={g.key}>
                  <td>{describe(g)}</td>
                  <td>
                    {n(report[g.key], 2)} {readings[g.key][1]}
                  </td>
                  <td className={meets(g, report) ? "good" : "warn"}>
                    {meets(g, report) ? "Met" : "Missed"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            You called {n(report.predicted)} m and the rocket reached{" "}
            {n(report.h)} m, a miss of {n(miss)} m
            {report.h > 0 && ` (${n((miss / report.h) * 100)}%)`}.{" "}
            {report.accurate ? "Good call." : "Outside the bonus range."}
          </p>
        </>
      )}
      {report.xp > 0 && (
        <p className="earned">
          +{report.xp} XP{report.rp > 0 && `, +${report.rp} RP`}
        </p>
      )}
      {promoted && <p className="promoted">Promoted to {ranks[rank].name}</p>}
      <div className="actions">
        <button
          className={report.outcome === "success" ? "" : "primary"}
          onClick={() => {
            dialog.current?.close();
            retry();
          }}
        >
          {report.outcome === "success" ? "Fly again" : "Revise and retry"}
        </button>
        <button onClick={() => dialog.current?.close()}>View telemetry</button>
        <a
          className={report.outcome === "success" ? "button primary" : "button"}
          href="#"
        >
          Back to headquarters
        </a>
      </div>
    </dialog>
  );
}
