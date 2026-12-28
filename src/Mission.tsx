import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  CircleStop,
  Flame,
  FastForward,
  Play,
  Warehouse,
} from "lucide-react";
import { AltitudeBand, Portrait } from "./art";
import { Debrief } from "./Debrief";
import { FlightView } from "./FlightView";
import { num } from "./format";
import {
  blockers,
  doubtful,
  firingsLeft,
  flightProfile,
  flightScenario,
  knownThrust,
  lookup,
  standing,
  standRank,
  type Career,
  type Contract,
  type Report,
} from "./game/career";
import { exhaust, propellant } from "./game/ascent";
import { assemble } from "./game/catalog";
import { restoreFlight, type Flight } from "./game/flight";
import { sources } from "./Hangar";
import { holdPage } from "./route";
import { SoundButton } from "./SoundButton";
import { cue, unlock } from "./sound";
import { loadFlight, saveFlight } from "./storage";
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
  finish: (flight: Flight, predicted: number, manual?: boolean) => Report;
}) {
  const [left] = useState(() => {
    const found = loadFlight();
    if (found?.contract !== contract.id) return null;
    // Only the same rocket can pick up where it was.
    const now = flightScenario(career, contract);
    return found.mass === now.mass && found.thrust === now.thrust
      ? found
      : null;
  });
  const {
    flight,
    status,
    speed,
    rate,
    toggle,
    pause,
    abort,
    reset,
    cut,
    skip,
  } = useRun(
    () =>
      left &&
      restoreFlight(
        flightScenario(career, contract),
        left.t,
        flightProfile(career, left.cutoff),
      ),
  );
  const [call, predict] = useState(left ? String(left.call) : "");
  /** Planned engine stop in seconds. Blank burns the tank dry. */
  const [plan, setPlan] = useState("");
  /** The engine was stopped by hand on this flight. */
  const manual = useRef(left?.manual ?? false);
  /** Seconds to liftoff, or null when no countdown is running. */
  const [count, tick] = useState<number | null>(null);
  const leaving = useRef<HTMLDialogElement>(null);
  const letGo = useRef(() => {});
  const [report, file] = useState<Report | null>(null);
  const [testing, visit] = useState(false);
  const [asked, ask] = useState(false);
  const mara = useRef<HTMLDialogElement>(null);
  const main = useRef<HTMLButtonElement>(null);
  const settled = useRef<Flight | null>(null);
  const parts = useMemo(() => assemble(career.design).parts, [career.design]);
  const { rank } = standing(career);
  const problems = blockers(career, contract);
  const counting = count !== null;
  const called = call.trim() !== "" && Number(call) >= 0;
  const cutoff = plan.trim() === "" ? undefined : Number(plan);
  const planned = cutoff === undefined || (cutoff > 0 && cutoff <= 600);
  const known = knownThrust(career, contract);
  const { mass } = assemble(career.design).scenario;
  const running = status === "Running";
  const ended = !!status && ["Complete", "Aborted", "Fault"].includes(status);
  useEffect(() => {
    if (!ended || !flight || settled.current === flight) return;
    settled.current = flight;
    saveFlight(null);
    const result = finish(flight, Number(call), manual.current);
    cue(result.outcome === "success" ? "met" : "missed");
    file(result);
  }, [ended, flight, finish, call]);
  const live = !!flight && !ended;
  useEffect(() => {
    if (!live) return;
    letGo.current = holdPage(() => {
      pause();
      if (!leaving.current?.open) leaving.current?.showModal();
    });
    return letGo.current;
  });
  useEffect(() => {
    function hide() {
      if (!document.hidden) return;
      tick(null);
      if (live)
        saveFlight({
          contract: contract.id,
          call: Number(call),
          t: flight.snapshot.t,
          ...flight.scenario,
          ...(flight.cutoffAt === undefined ? {} : { cutoff: flight.cutoffAt }),
          manual: manual.current,
        });
    }
    document.addEventListener("visibilitychange", hide);
    return () => document.removeEventListener("visibilitychange", hide);
  }, [live, flight, contract, call]);
  useEffect(() => {
    if (flight || counting) main.current?.focus();
  }, [flight, counting]);
  const launch = () => {
    if (!flight) {
      cue("ignition");
      manual.current = false;
    }
    tick(null);
    toggle(flightScenario(career, contract), flightProfile(career, cutoff));
  };
  useEffect(() => {
    if (count === null) return;
    const id = setTimeout(() => {
      if (count > 1) {
        cue("count");
        tick(count - 1);
      } else launch();
    }, 1000);
    return () => clearTimeout(id);
    // Only the count drives the clock.
  }, [count]);
  function countdown() {
    unlock();
    cue("count");
    tick(3);
  }

  if (report)
    return (
      <Debrief
        report={report}
        contract={contract}
        career={career}
        path={settled.current?.history ?? []}
        stop={settled.current?.engineStop}
        retry={() => {
          reset();
          file(null);
          predict("");
        }}
      />
    );
  const snap = flight?.snapshot;
  const h = snap?.h ?? 0;
  // The band shows the ceiling when there is one, as that is the one to watch.
  const heights = contract.goals.filter((g) => g.key === "h" && g.max !== 0);
  const ceiling = heights.find((g) => g.max !== undefined);
  const goal = (ceiling?.max ?? heights[0]?.min) || 0;
  const tank = propellant[career.design.Tank];
  const fullBurn = (tank * exhaust) / known.thrust;
  const fuel = flight ? flight.propellant : 1;
  const burning = !!flight?.burning && !!status && status !== "Ready";
  const falling = !!flight && !burning && !!flight.chute && !ended;
  const line = called ? Number(call) : undefined;
  return (
    <main className={"mission " + (flight || counting ? "flying" : "briefing")}>
      <div className="window">
        <FlightView
          flight={flight}
          status={status ?? "Ready"}
          parts={parts}
          rank={rank}
          call={line}
          tools={<SoundButton />}
        />
      </div>
      {flight || counting ? (
        <div className="plates" data-theme="dark">
          <p className="plate name">
            <b>{contract.title}</b>
            <span role="status">
              {counting
                ? "Counting down"
                : flight?.lag
                  ? "Catching up"
                  : status}
            </span>
          </p>
          <div className="plate scale">
            <AltitudeBand
              now={h}
              call={line ?? 0}
              goal={goal}
              limit={!!ceiling}
            />
          </div>
          <div className="plate readouts">
            <Readout
              name="Time"
              value={
                counting ? `T-${count}.0` : "T+" + (snap?.t ?? 0).toFixed(1)
              }
              unit="s"
            />
            <Readout name="Altitude" value={h.toFixed(1)} unit="m" kind="big" />
            <Readout
              name="Speed"
              value={(snap?.v ?? 0).toFixed(1)}
              unit="m/s"
            />
            <Readout
              name={
                burning
                  ? "Peak if cut now"
                  : flight?.chute
                    ? "Peak"
                    : "Coming peak"
              }
              value={(flight?.apogee ?? 0).toFixed(1)}
              unit="m"
              kind="yours"
            />
            <Readout
              name="Propellant"
              value={(fuel * 100).toFixed(0)}
              unit={
                burning || !flight || status === "Ready" ? "%" : "%, engine off"
              }
            />
          </div>
          {counting && (
            <p className="count" key={count} aria-live="assertive">
              {count}
            </p>
          )}
          <div className="plate acts">
            <button ref={main} onClick={launch}>
              {counting ? "Launch now" : running ? "Pause" : "Resume"}
            </button>
            {counting ? (
              <button onClick={() => tick(null)}>Hold</button>
            ) : (
              <>
                {falling ? (
                  <button onClick={skip}>
                    <FastForward />
                    Skip to landing
                  </button>
                ) : (
                  <button
                    className="cut"
                    disabled={!burning}
                    onClick={() => {
                      if (cut()) manual.current = true;
                    }}
                  >
                    <CircleStop />
                    Cut engine
                  </button>
                )}
                <button className="danger" onClick={abort}>
                  Abort
                </button>
                <Speed value={speed} change={rate} />
              </>
            )}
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
                Propellant
                <br />
                <small>{lookup(career.design.Tank).part.name}</small>
              </dt>
              <dd>
                {num(tank)} kg
                <small> lasts about {num(fullBurn)} s</small>
              </dd>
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
          <label className="cutoff">
            <span>
              Engine cutoff
              <small>Blank burns until the tank is empty</small>
            </span>
            <span className="call">
              <input
                form="launch"
                aria-label="Engine cutoff"
                type="number"
                inputMode="decimal"
                min="0.1"
                max="600"
                step="any"
                placeholder="Full"
                value={plan}
                onChange={(e) => setPlan(e.target.value)}
              />{" "}
              s
            </span>
          </label>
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
              id="launch"
              className="launch"
              onSubmit={(e) => {
                e.preventDefault();
                if (!called || !planned) return;
                if (!asked && doubtful(career, contract)) {
                  ask(true);
                  mara.current?.showModal();
                } else countdown();
              }}
            >
              <label>
                Call your peak altitude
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
              <button className="go" disabled={!called || !planned}>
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
              countdown();
            }}
          >
            Launch anyway
          </button>
        </div>
      </dialog>
      <dialog ref={leaving} className="ask-once" aria-labelledby="leaveTitle">
        <h1 id="leaveTitle">Leave this flight?</h1>
        <p>
          It's paused at T+{(snap?.t ?? 0).toFixed(1)} s. Leaving aborts it and
          the abort goes in your log.
        </p>
        <div className="pair">
          <button
            className="danger"
            onClick={() => {
              abort();
              settled.current = flight;
              saveFlight(null);
              if (flight) finish(flight, Number(call), manual.current);
              // The page asked for is waiting one step back.
              letGo.current();
              leaving.current?.close();
              history.back();
            }}
          >
            Abort and leave
          </button>
          <button className="go" onClick={() => leaving.current?.close()}>
            Stay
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
