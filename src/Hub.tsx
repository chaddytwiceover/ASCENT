import {
  loadLimit,
  observationContract,
  observationFloor,
  observationMinimum,
} from "./game/observation";
import {
  ascentContract,
  ascentMinApogee,
  ascentMinSpeed,
  ascentWindow,
} from "./game/ascent";
import { useState } from "react";
import { Lock } from "lucide-react";
import { ContractPicture, Portrait, RankBand } from "./art";
import { num } from "./format";
import {
  backgrounds,
  bonus,
  contracts,
  isOpen,
  lookup,
  ranks,
  readings,
  standing,
  type Career,
  type Contract,
  type Report,
} from "./game/career";
import { assemble } from "./game/catalog";
import { bench } from "./game/stand";

export function Outcome({ is }: { is: Report["outcome"] }) {
  return is === "success" ? (
    <b className="st ok">✓ Met</b>
  ) : is === "missed" ? (
    <b className="st no">✕ Missed</b>
  ) : (
    <b className="st wa">▲ Aborted</b>
  );
}
export function Terms({ contract }: { contract: Contract }) {
  return (
    <ul className="goals">
      {contract.id === observationContract && (
        <>
          <li>
            <span>Time at or above {observationFloor} m</span>
            <b>At least {observationMinimum} s</b>
          </li>
          <li>
            <span>Peak imager load</span>
            <b>At most {loadLimit} m/s²</b>
          </li>
        </>
      )}
      {contract.id === ascentContract && (
        <>
          <li>
            <span>Apogee</span>
            <b>At least {ascentMinApogee} m</b>
          </li>
          <li>
            <span>Peak speed</span>
            <b>At least {ascentMinSpeed} m/s</b>
          </li>
          <li>
            <span>Touchdown</span>
            <b>Within {ascentWindow} s</b>
          </li>
        </>
      )}
      {contract.goals.map(({ key, min, max }) => (
        <li key={key}>
          <span>
            {key === "h" && max === 0 ? "Full 10 s burn" : readings[key][0]}
          </span>
          <b>
            {key === "h" && max === 0
              ? "Stay on the pad"
              : `${min ?? max} ${readings[key][1]} or ${min === undefined ? "less" : "more"}`}
          </b>
        </li>
      ))}
      {contract.carry.map((id) => (
        <li key={id}>
          <span>{lookup(id).slot}</span>
          <b>{lookup(id).part.name}</b>
        </li>
      ))}
    </ul>
  );
}
export function Pay({ contract }: { contract: Contract }) {
  return (
    <p className="pay">
      <b>{contract.xp} XP</b>
      {contract.rp > 0 && <b>{contract.rp} RP</b>}
    </p>
  );
}
export function Badge({ career }: { career: Career }) {
  const { xp, rp, rank } = standing(career);
  const next = ranks[rank + 1];
  const floor = ranks[rank].xp;
  return (
    <section className="badge" aria-label="Your badge">
      <RankBand rank={rank} width={54} height={180} />
      <div>
        <h2>{career.name}</h2>
        <p className="rank">{ranks[rank].name}</p>
        <progress
          aria-label="Progress to next rank"
          max={next ? next.xp - floor : 1}
          value={next ? xp - floor : 1}
        />
        <p>
          {next
            ? `${xp} XP. ${next.xp - xp} more to ${next.name}.`
            : `${xp} XP. Top rank reached.`}
        </p>
        <p className="pay">
          <b>{rp} RP</b>
          <span>
            {career.bonuses.length} of {contracts.length} calls on target
          </span>
        </p>
        <p className="perk">
          {backgrounds[career.background].name}.{" "}
          {backgrounds[career.background].perk}
        </p>
      </div>
    </section>
  );
}
export function Hub({ career }: { career: Career }) {
  const { rank } = standing(career);
  const now = contracts.find((c) => !career.completed.includes(c.id));
  const later = now ? contracts.slice(contracts.indexOf(now) + 1) : [];
  return (
    <main className="page hub">
      {now ? (
        <article className="sheet">
          <ContractPicture
            contract={now}
            parts={assemble(career.design).parts}
            rank={rank}
          />
          <div>
            <div>
              <h1>{now.title}</h1>
              <p>{now.brief}</p>
              <Portrait from={now.from} />
            </div>
            <div>
              <Terms contract={now} />
              <Pay contract={now} />
              <p className="note">
                +{bonus.xp} XP and +{bonus.rp} RP if you meet it and your first
                call is close.
              </p>
              <a
                className="button go"
                href={"#" + now.id}
                aria-label={"Accept: " + now.title}
              >
                Sign and accept
              </a>
            </div>
          </div>
        </article>
      ) : (
        <article className="sheet">
          <ContractPicture
            contract={contracts.at(-1)!}
            parts={assemble(career.design).parts}
            rank={rank}
          />
          <div>
            <div>
              <h1>Your name is on the door</h1>
              <p>
                Every contract is done and Meridian is yours to run. You can
                still fly any of them again with a different rocket.
              </p>
              <Portrait from="Director Amara Lind" />
            </div>
            <div>
              <a className="button go" href="#contracts">
                Choose a contract to refly
              </a>
            </div>
          </div>
        </article>
      )}
      <aside>
        <Badge career={career} />
        <section>
          <h2>Latest flights</h2>
          {career.log.length ? (
            <ul className="recent">
              {career.log.slice(0, 3).map((r, i) => (
                <li key={career.log.length - i}>
                  <b>{contracts.find((c) => c.id === r.contract)!.title}</b>
                  <Outcome is={r.outcome} />
                  <span>
                    Called <i>{num(r.predicted, 1)} m</i>
                  </span>
                  <span>
                    Flown {num(r.ascent?.apogee ?? r.observation?.apogee ?? r.h, 1)}{" "}
                    m
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="note">Nothing flown yet. Mara is waiting.</p>
          )}
        </section>
        {later.length > 0 && (
          <section>
            <h2>After this</h2>
            <ul className="recent">
              {later.slice(0, 3).map((c) => (
                <li key={c.id}>
                  <b>{c.title}</b>
                  <span>{c.xp} XP</span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </aside>
    </main>
  );
}
export function Contracts({ career }: { career: Career }) {
  return (
    <main className="page">
      <h1>Contracts</h1>
      <ol className="board">
        {contracts.map((c, i) => {
          const done = career.completed.includes(c.id);
          return isOpen(career, c.id) ? (
            <li key={c.id} className="sheet">
              <div>
                <h2>{c.title}</h2>
                {done && <b className="st ok">✓ Complete</b>}
                <Portrait from={c.from} />
              </div>
              <Terms contract={c} />
              <div>
                <Pay contract={c} />
                <a
                  className={done ? "button" : "button go"}
                  href={"#" + c.id}
                  aria-label={(done ? "Fly again: " : "Accept: ") + c.title}
                >
                  {done ? "Fly again" : "Sign and accept"}
                </a>
              </div>
            </li>
          ) : (
            <li key={c.id} className="shut">
              <h2>{c.title}</h2>
              <p>
                <Lock /> Complete {contracts[i - 1].title} to open this.
              </p>
            </li>
          );
        })}
      </ol>
    </main>
  );
}
export function Log({
  career,
  update,
}: {
  career: Career;
  update: (career: null) => void;
}) {
  const [leaving, leave] = useState(false);
  const title = (id: string) => contracts.find((c) => c.id === id)!.title;
  const stands = contracts.flatMap((c) =>
    ["e1", "e2", "e3"].flatMap((engine) =>
      bench(career.seed, career.tests, c.id, engine).firings.map((f, i) => ({
        ...f,
        key: c.id + engine + i,
        contract: c.id,
        engine,
      })),
    ),
  );
  return (
    <main className="page">
      <h1>Log</h1>
      <h2>Flights</h2>
      {career.log.length ? (
        <div className="scroll">
          <table className="flights">
            <thead>
              <tr>
                <th>Contract</th>
                <th>Result</th>
                <th>Called</th>
                <th>Measured altitude</th>
                <th>Final velocity</th>
                <th>Engine gave</th>
              </tr>
            </thead>
            <tbody>
              {career.log.map((r, i) => (
                <tr key={career.log.length - i}>
                  <td>{title(r.contract)}</td>
                  <td>
                    <Outcome is={r.outcome} />
                  </td>
                  <td className="yours">{num(r.predicted, 1)} m</td>
                  <td>
                    {num(r.ascent?.apogee ?? r.observation?.apogee ?? r.h, 1)} m
                  </td>
                  <td>{num(r.v, 1)} m/s</td>
                  <td>{r.a > 0 ? num(r.thrust) + " N" : "Unknown"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p>No flights yet. Accept a contract to get started.</p>
      )}
      {stands.length > 0 && (
        <>
          <h2>Test firings</h2>
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  <th>For</th>
                  <th>Engine</th>
                  <th>Limit</th>
                  <th>Ran</th>
                  <th>Result</th>
                </tr>
              </thead>
              <tbody>
                {stands.map((f) => (
                  <tr key={f.key}>
                    <td>{title(f.contract)}</td>
                    <td>{lookup(f.engine).part.name}</td>
                    <td className="yours">{f.limit}%</td>
                    <td>
                      {num(f.seconds, 1)} of {f.burn} s
                    </td>
                    <td>
                      {f.result === "full" ? (
                        <b className="st ok">✓ Full burn</b>
                      ) : f.result === "stopped" ? (
                        <b className="st wa">▲ Stopped by limit</b>
                      ) : (
                        <b className="st no">✕ Damaged</b>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
      <p className="quit">
        {leaving ? (
          <>
            This deletes {career.name}'s career for good.{" "}
            <button className="danger" onClick={() => update(null)}>
              Delete career
            </button>{" "}
            <button onClick={() => leave(false)}>Keep it</button>
          </>
        ) : (
          <button onClick={() => leave(true)}>Start over</button>
        )}
      </p>
    </main>
  );
}
