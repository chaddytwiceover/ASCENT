import { useState } from "react";
import { Boxes, Check, FlaskConical, Lock } from "lucide-react";
import { Assembly } from "./Assembly";
import { Header } from "./Header";
import { assemble } from "./game/catalog";
import {
  backgrounds,
  buy,
  contracts,
  describe,
  giveBack,
  isOpen,
  lookup,
  owns,
  price,
  ranks,
  standing,
  store,
  type Career,
} from "./game/career";

const results = { success: "Complete", missed: "Missed", aborted: "Aborted" };
export function Headquarters({
  career,
  update,
}: {
  career: Career;
  update: (career: Career | null) => void;
}) {
  const [hangar, open] = useState(false);
  const [leaving, leave] = useState(false);
  const { xp, rp, rank } = standing(career);
  const next = ranks[rank + 1];
  const floor = ranks[rank].xp;
  const fitted = Object.values(career.design);
  const { scenario } = assemble(career.design);
  const director = career.completed.length === contracts.length;
  return (
    <>
      <Header>
        <a className="button" href="#sandbox">
          <FlaskConical />
          Sandbox
        </a>
      </Header>
      <main className="wrap hq">
        <h1>{director ? "Welcome, Director" : "Headquarters"}</h1>
        <section className="badge-card">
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
          <dl>
            <div>
              <dt>Research points</dt>
              <dd>{rp} RP</dd>
            </div>
            <div>
              <dt>Calls on target</dt>
              <dd>
                {career.bonuses.length} of {contracts.length}
              </dd>
            </div>
          </dl>
          <p>
            <b>{backgrounds[career.background].name}</b>
            <br />
            {backgrounds[career.background].perk}
          </p>
          <div className="stack">
            <h3>Current rocket</h3>
            <p>{fitted.map((id) => lookup(id).part.name).join(", ")}</p>
            <p>
              {scenario.mass.toLocaleString("en-US")} kg,{" "}
              {scenario.thrust.toLocaleString("en-US")} N
            </p>
            <button onClick={() => open(true)}>
              <Boxes />
              Open hangar
            </button>
          </div>
        </section>
        <section className="board">
          <h2>Contracts</h2>
          <ol>
            {contracts.map((c, i) => {
              const done = career.completed.includes(c.id);
              const ready = isOpen(career, c.id);
              return (
                <li key={c.id} className={ready ? "" : "locked"}>
                  <div>
                    <h3>{c.title}</h3>
                    <p className="from">{c.from}</p>
                    {ready ? (
                      <>
                        {!done && <p>{c.brief}</p>}
                        <ul>
                          {c.goals.map((g) => (
                            <li key={g.key}>{describe(g)}</li>
                          ))}
                          {c.carry.map((id) => (
                            <li key={id}>Fly the {lookup(id).part.name}</li>
                          ))}
                        </ul>
                      </>
                    ) : (
                      <p>
                        <Lock /> Complete {contracts[i - 1].title} to open this.
                      </p>
                    )}
                  </div>
                  <div className="reward">
                    <span>
                      {c.xp} XP{c.rp > 0 && `, ${c.rp} RP`}
                    </span>
                    {done && (
                      <span className="done">
                        <Check /> Complete
                      </span>
                    )}
                    {ready && (
                      <a
                        className={done ? "button" : "button primary"}
                        href={"#" + c.id}
                        aria-label={
                          (done ? "Fly again: " : "Accept: ") + c.title
                        }
                      >
                        {done ? "Fly again" : "Accept"}
                      </a>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        </section>
        <section className="shop">
          <h2>Workshop</h2>
          <p>
            Buy parts with research points. Return any part that isn't fitted
            for a full refund.
          </p>
          <ul>
            {Object.keys(store).map((id) => {
              const { slot, part } = lookup(id);
              const cost = price(id, career.background);
              const mine = owns(career, id);
              const locked = rank < store[id];
              const reason = locked
                ? "Needs rank " + ranks[store[id]].name
                : mine
                  ? fitted.includes(id)
                    ? "Fitted to your rocket"
                    : "In your workshop"
                  : rp < cost
                    ? `${cost - rp} RP short`
                    : "Available";
              return (
                <li key={id} className={locked ? "locked" : ""}>
                  <i style={{ background: part.color }} />
                  <div>
                    <h3>{part.name}</h3>
                    <p>
                      {slot}, {part.mass.toLocaleString("en-US")} kg
                      {part.thrust > 0 &&
                        `, ${part.thrust.toLocaleString("en-US")} N`}
                    </p>
                    <p className="from">{reason}</p>
                  </div>
                  <button
                    aria-label={`${mine ? "Return" : "Buy"} ${part.name}`}
                    disabled={mine ? fitted.includes(id) : locked || rp < cost}
                    onClick={() =>
                      update(mine ? giveBack(career, id) : buy(career, id))
                    }
                  >
                    {mine ? "Return" : `${cost} RP`}
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
        <section className="log">
          <h2>Flight log</h2>
          {career.log.length ? (
            <div className="scroll">
              <table>
                <thead>
                  <tr>
                    <th>Contract</th>
                    <th>Result</th>
                    <th>Called</th>
                    <th>Reached</th>
                    <th>Top speed</th>
                  </tr>
                </thead>
                <tbody>
                  {career.log.slice(0, 8).map((r, i) => (
                    <tr key={career.log.length - i}>
                      <td>
                        {contracts.find((c) => c.id === r.contract)!.title}
                      </td>
                      <td>{results[r.outcome]}</td>
                      <td>{r.predicted.toFixed(1)} m</td>
                      <td>{r.h.toFixed(1)} m</td>
                      <td>{r.v.toFixed(1)} m/s</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p>No flights yet. Accept a contract to get started.</p>
          )}
        </section>
        <p className="quit">
          {leaving ? (
            <>
              This deletes {career.name}'s career for good.{" "}
              <button onClick={() => update(null)}>Delete career</button>{" "}
              <button onClick={() => leave(false)}>Keep it</button>
            </>
          ) : (
            <button onClick={() => leave(true)}>Start over</button>
          )}
        </p>
      </main>
      {hangar && (
        <Assembly
          design={career.design}
          owned={(id) => owns(career, id)}
          close={() => open(false)}
          apply={(design) => {
            update({ ...career, design });
            open(false);
          }}
        />
      )}
    </>
  );
}
