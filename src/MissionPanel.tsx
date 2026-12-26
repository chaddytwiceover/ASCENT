import { ClipboardList } from "lucide-react";
import { describe, lookup, type Contract, type Report } from "./game/career";

export function MissionPanel({
  contract,
  problems,
  prediction,
  predict,
  locked,
  report,
}: {
  contract: Contract;
  problems: string[];
  prediction: string;
  predict: (value: string) => void;
  locked: boolean;
  report: Report | null;
}) {
  return (
    <section className="setup brief">
      <h2>
        <ClipboardList />
        Contract
      </h2>
      <p>{contract.brief}</p>
      <p className="from">{contract.from}</p>
      <h3>Objectives</h3>
      <ul>
        {contract.goals.map((g) => (
          <li key={g.key}>{describe(g)}</li>
        ))}
        {contract.carry.map((id) => (
          <li key={id}>Fly the {lookup(id).part.name}</li>
        ))}
      </ul>
      <label>
        Call your altitude at T+10 s
        <div>
          <input
            aria-label="Predicted altitude"
            type="number"
            min="0"
            step="any"
            value={prediction}
            disabled={locked}
            onChange={(e) => predict(e.target.value)}
          />
          <span>m</span>
        </div>
      </label>
      {problems.length ? (
        <ul className="warn">
          {problems.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      ) : (
        <p className="hint">
          {report
            ? "Reset to fly again."
            : locked
              ? "Your call is locked in."
              : "Enter 0 if you think it stays on the pad. A good first call on a new rocket earns a bonus."}
        </p>
      )}
    </section>
  );
}
