import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Flame, Play, Warehouse } from "lucide-react";
import { AltitudeBand, Portrait } from "./art";
import { Debrief } from "./Debrief";
import { FlightView } from "./FlightView";
import { num } from "./format";
import {
  blockers,
  doubtful,
  firingsLeft,
  flightScenario,
  knownThrust,
  lookup,
  standing,
  standRank,
  type Career,
  type Contract,
  type Report,
} from "./game/career";
import { assemble } from "./game/catalog";
import type { Flight } from "./game/flight";
import { sources } from "./Hangar";
import { Terms } from "./Hub";
import { TestStand } from "./TestStand";
import { Live, Speed, useRun } from "./useRun";

function Readout({
  name,
  value,
  unit,
  kind = "",
}: {
  name: string;
  value: string;
  unit: string;
  kind?: string;
}) {
  return (
    <div className={"readout " + kind}>
      <span>{name}</span>
      <b>
        <Live value={value} />
        <small>{unit}</small>
      </b>
    </div>
  );
}
/** One contract from briefing to debrief. */
export function Mission({
  career,
  contract,
  update,
  finish,
}: {
  career: Career;
  contract: Contract;
  update: (career: Career) => void;
  finish: (flight: Flight, predicted: number) => Report;
}) {
  const { flight, status, speed, rate, toggle, abort, reset } = useRun();
  const [call, predict] = useState("");
  const [report, file] = useState<Report | null>(null);
  const [testing, visit] = useState(false);
  const [asked, ask] = useState(false);
  const mara = useRef<HTMLDialogElement>(null);
  const main = useRef<HTMLButtonElement>(null);
  const settled = useRef<Flight | null>(null);
  const parts = useMemo(() => assemble(career.design).parts, [career.design]);
  const { rank } = standing(career);
  const problems = blockers(career, contract);
  const called = call.trim() !== "" && Number(call) >= 0;
  const known = knownThrust(career, contract);
  const { mass } = assemble(career.design).scenario;
  const running = status === "Running";
  const ended = !!status && ["Complete", "Aborted", "Fault"].includes(status);
  useEffect(() => {
    if (!ended || !flight || settled.current === flight) return;
    settled.current = flight;
    file(finish(flight, Number(call)));
  }, [ended, flight, finish, call]);
  useEffect(() => {
    if (flight) main.current?.focus();
  }, [flight]);
  const launch = () => toggle(flightScenario(career, contract));

  if (report)
    return (
      <Debrief
        report={report}
        contract={contract}
        career={career}
        retry={() => {
          reset();
          file(null);
          predict("");
        }}
      />
    );
  const snap = flight?.snapshot;
  const h = snap?.h ?? 0;
  const goal = contract.goals.find((g) => g.key === "h")?.min ?? 0;
  const line = called ? Number(call) : undefined;
  return (
    <main className={"mission " + (flight ? "flying" : "briefing")}>
      <div className="window">
        <FlightView
          flight={flight}
          status={status ?? "Ready"}
          parts={parts}
          rank={rank}
          call={line}
        />
      </div>
      {flight ? (
        <div className="plates" data-theme="dark">
          <p className="plate name">
            <b>{contract.title}</b>
            <span role="status">
              {running && flight.lag ? "Catching up" : status}
            </span>
          </p>
          <div className="plate scale">
            <AltitudeBand now={h} call={line ?? 0} goal={goal} />
          </div>
          <div className="plate readouts">
            <Readout
              name="Time"
              value={"T+" + (snap?.t ?? 0).toFixed(1)}
              unit="s"
            />
            <Readout name="Altitude" value={h.toFixed(1)} unit="m" kind="big" />
            <Readout
              name="Speed"
              value={(snap?.v ?? 0).toFixed(1)}
              unit="m/s"
            />
            <Readout
              name={h > (line ?? 0) ? "Past your call" : "To your call"}
              value={Math.abs((line ?? 0) - h).toFixed(1)}
              unit="m"
              kind="yours"
            />
          </div>
          <div className="plate acts">
            <button ref={main} onClick={launch}>
              {running ? "Pause" : "Resume"}
            </button>
            <button className="danger" onClick={abort}>
              Abort
            </button>
            <Speed value={speed} change={rate} />
          </div>
        </div>
      ) : (
        <section className="brief" aria-label="Briefing">
          <a href="#" className="back">
            <ArrowLeft />
            Hub
          </a>
          <h1>{contract.title}</h1>
          <Portrait from={contract.from} size={48} />
          <p>{contract.brief}</p>
          <Terms contract={contract} />
          <dl>
            <div>
              <dt>Rocket mass</dt>
              <dd>{num(mass)} kg</dd>
            </div>
            <div>
              <dt>
                Thrust, {sources[known.source]}
                <br />
                <small>{lookup(career.design.Engine).part.name}</small>
              </dt>
              <dd>
                {num(known.thrust)} N
                {known.error > 0 && <small> ± {num(known.error)}</small>}
              </dd>
            </div>
          </dl>
          <div className="pair">
            <a className="button" href="#hangar">
              <Warehouse />
              Hangar
            </a>
            {rank >= standRank && (
              <button onClick={() => visit(true)}>
                <Flame />
                Test stand
                <small>{firingsLeft(career, contract)} left</small>
              </button>
            )}
          </div>
          {problems.length ? (
            problems.map((p) => (
              <p key={p} className="st no">
                ✕ {p}
              </p>
            ))
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!called) return;
                if (!asked && doubtful(career, contract)) {
                  ask(true);
                  mara.current?.showModal();
                } else launch();
              }}
            >
              <label>
                Call your altitude at T+10 s
                <span className="call">
                  <input
                    aria-label="Predicted altitude"
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="any"
                    value={call}
                    onChange={(e) => predict(e.target.value)}
                  />{" "}
                  m
                </span>
              </label>
              <button className="go" disabled={!called}>
                <Play />
                Launch
              </button>
            </form>
          )}
        </section>
      )}
      <dialog ref={mara} className="ask-once" aria-labelledby="maraTitle">
        <Portrait from="Mara Voss, Test Stand Lead" size={72} />
        <h1 id="maraTitle">Are you sure?</h1>
        <p>
          Read the terms again, then look at your thrust and your weight. I'll
          sign off if you want to see what happens. You learn either way.
        </p>
        <div className="pair">
          <button onClick={() => mara.current?.close()}>Let me check</button>
          <button
            className="go"
            onClick={() => {
              mara.current?.close();
              launch();
            }}
          >
            Launch anyway
          </button>
        </div>
      </dialog>
      {testing && (
        <TestStand
          career={career}
          contract={contract}
          update={update}
          close={() => visit(false)}
        />
      )}
    </main>
  );
}
