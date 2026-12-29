import {
  ascentContract,
  ascentCutoffOptions,
  ascentMinApogee,
  defaultAscentCutoff,
  simulateAscent,
} from "./game/ascent";
import { validate } from "./game/domain";
import {
  cutoffOptions,
  defaultCutoff,
  flightHz,
  observationContract,
  observationFloor,
  observationTrajectory,
} from "./game/observation";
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
  flightVehicle,
  knownThrust,
  lookup,
  standing,
  standRank,
  type Career,
  type Contract,
  type Report,
} from "./game/career";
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
  finish: (flight: Flight, predicted: number) => Report;
}) {
  const observing = contract.id === observationContract;
  const ascending = contract.id === ascentContract;
  const [unfinished] = useState(loadFlight);
  const restart =
    (observing &&
      unfinished?.contract === contract.id &&
      !unfinished.observation) ||
    (ascending && unfinished?.contract === contract.id && !unfinished.ascent);
  const [left] = useState(() => {
    const found = unfinished;
    if (restart) return null;
    if (found?.contract !== contract.id) return null;
    // Only the same rocket can pick up where it was.
    const now = flightScenario(career, contract);
    return found.mass === now.mass && found.thrust === now.thrust
      ? found
      : null;
  });
  const { flight, status, speed, rate, toggle, pause, cutoff, abort, reset } =
    useRun(
      () =>
        left &&
        restoreFlight(
          flightScenario(career, contract),
          left.t,
          left.observation,
          left.ascent
            ? {
                vehicle: flightVehicle(career, contract),
                plan: {
                  plannedCutoff: left.ascent.plannedCutoff,
                  ...(left.ascent.manualTick === undefined
                    ? {}
                    : { manualTick: left.ascent.manualTick }),
                },
              }
            : undefined,
        ),
    );
  const [planned, plan] = useState(
    left?.observation?.plannedCutoff ?? defaultCutoff,
  );
  const [ascentPlanned, planAscent] = useState<number | null>(
    left?.ascent ? left.ascent.plannedCutoff : defaultAscentCutoff,
  );
  useEffect(() => {
    if (restart) saveFlight(null);
  }, [restart]);
  const [call, predict] = useState(left ? String(left.call) : "");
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
  const built = useMemo(() => assemble(career.design), [career.design]);
  const parts = built.parts;
  const { rank } = standing(career);
  const problems = blockers(career, contract);
  const counting = count !== null;
  const called =
    call.trim() !== "" && Number.isFinite(Number(call)) && Number(call) >= 0;
  const known = knownThrust(career, contract);
  const { mass } = built.scenario;
  const comparison = useMemo(
    () =>
      observing
        ? [known.thrust - known.error, known.thrust + known.error].map(
            (thrust) => {
              const trajectory = observationTrajectory(
                validate(mass, Math.max(0, thrust)),
                planned,
              );
              return trajectory.metrics(trajectory.endTime);
            },
          )
        : [],
    [observing, known.thrust, known.error, mass, planned],
  );
  const ascentComparison = useMemo(
    () =>
      ascending
        ? [known.thrust - known.error, known.thrust + known.error].map(
            (thrust) => {
              const sim = simulateAscent(
                {
                  mass,
                  thrust: Math.max(0, thrust),
                  propellant: built.propellant,
                  burnRate: built.burnRate,
                  dragArea: built.dragArea,
                },
                { plannedCutoff: ascentPlanned },
              );
              return {
                apogee: sim.report.apogee,
                peakSpeed: sim.report.peakSpeed,
                touchdown: sim.endTime,
                peakDrag: sim.report.peakDrag / 1000,
                fuelLeft: sim.report.fuelLeft,
              };
            },
          )
        : [],
    [
      ascending,
      known.thrust,
      known.error,
      mass,
      built.propellant,
      built.burnRate,
      built.dragArea,
      ascentPlanned,
    ],
  );
  const observation = flight?.observation;
  const ascent = flight?.ascent;
  const ascentTel = flight?.ascentTelemetry;
  const running = status === "Running";
  const ended = !!status && ["Complete", "Aborted", "Fault"].includes(status);
  useEffect(() => {
    if (!ended || !flight || settled.current === flight) return;
    settled.current = flight;
    saveFlight(null);
    const result = finish(flight, Number(call));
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
      if (live) {
        const plan = flight.observationPlan;
        const aPlan = flight.ascentPlan;
        saveFlight({
          contract: contract.id,
          call: Number(call),
          t: flight.snapshot.t,
          ...flight.scenario,
          ...(plan ? { observation: { ...plan, tick: flight.tick } } : {}),
          ...(aPlan ? { ascent: { ...aPlan, tick: flight.tick } } : {}),
        });
      }
    }
    document.addEventListener("visibilitychange", hide);
    return () => document.removeEventListener("visibilitychange", hide);
  }, [live, flight, contract, call]);
  useEffect(() => {
    if (flight || counting) main.current?.focus();
  }, [flight, counting]);
  const launch = () => {
    if (!flight) cue("ignition");
    tick(null);
    toggle(
      flightScenario(career, contract),
      observing ? { plannedCutoff: planned } : undefined,
      ascending
        ? {
            vehicle: flightVehicle(career, contract),
            plan: { plannedCutoff: ascentPlanned },
          }
        : undefined,
    );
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
        retry={() => {
          reset();
          file(null);
          predict("");
        }}
      />
    );
  const snap = flight?.snapshot;
  const h = snap?.h ?? 0;
  const goal = observing
    ? observationFloor
    : ascending
      ? ascentMinApogee
      : (contract.goals.find((g) => g.key === "h")?.min ?? 0);
  const line = called ? Number(call) : undefined;
  const phase =
    observation && (observation.cutoffTick === null ? "Powered" : "Coasting");
  const ascentPhase =
    ascentTel &&
    (ascentTel.phase === "powered"
      ? "Powered"
      : ascentTel.phase === "burnout"
        ? "Burnout"
        : ascentTel.phase === "coasting"
          ? "Coasting"
          : "Landed");
  function range(key: "apogee" | "observed" | "peakLoad") {
    const low = num(comparison[0][key], 2);
    const high = num(comparison[1][key], 2);
    return low === high ? low : low + "–" + high;
  }
  function ascentRange(
    key: "apogee" | "peakSpeed" | "touchdown" | "peakDrag" | "fuelLeft",
    digits = 1,
  ) {
    const a = ascentComparison[0][key];
    const b = ascentComparison[1][key];
    const low = num(Math.min(a, b), digits);
    const high = num(Math.max(a, b), digits);
    return low === high ? low : low + "–" + high;
  }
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
            <b>
              {contract.title}
              {phase && (
                <small>
                  {" "}
                  · {phase} · Cut at{" "}
                  {num(
                    observation?.cutoffTick != null
                      ? observation.cutoffTick / flightHz
                      : planned,
                    2,
                  )}{" "}
                  s
                </small>
              )}
              {ascentPhase && (
                <small>
                  {" "}
                  · {ascentPhase} ·{" "}
                  {ascent?.cutoffTick != null
                    ? `Cut at ${num(ascent.cutoffTick / flightHz, 2)} s`
                    : ascent?.burnoutTick != null
                      ? `Dry at ${num(ascent.burnoutTick / flightHz, 2)} s`
                      : ascentPlanned !== null
                        ? `Cut at ${num(ascentPlanned, 2)} s`
                        : "Burnout"}
                </small>
              )}
            </b>
            <span role="status">
              {counting
                ? "Counting down"
                : flight?.lag
                  ? "Catching up"
                  : status}
            </span>
          </p>
          <div className="plate scale">
            <AltitudeBand now={h} call={line ?? 0} goal={goal} />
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
            {observing ? (
              <>
                <Readout
                  name="Observation time"
                  value={(observation?.observed ?? 0).toFixed(2)}
                  unit="s"
                />
                <Readout
                  name="Imager load"
                  value={(flight ? flight.currentThrust / mass : 0).toFixed(2)}
                  unit="m/s²"
                />
              </>
            ) : ascending ? (
              <>
                <Readout
                  name="Speed"
                  value={(snap?.v ?? 0).toFixed(1)}
                  unit="m/s"
                />
                <Readout
                  name="Apogee if cut"
                  value={(ascentTel?.predictedApogee ?? 0).toFixed(1)}
                  unit="m"
                  kind="yours"
                />
                <Readout
                  name="Fuel"
                  value={(ascentTel && ascentTel.propellant > 0
                    ? (ascentTel.fuel / ascentTel.propellant) * 100
                    : 0
                  ).toFixed(1)}
                  unit="%"
                />
                <Readout
                  name="Drag"
                  value={((ascentTel?.drag ?? 0) / 1000).toFixed(1)}
                  unit="kN"
                />
              </>
            ) : (
              <>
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
              </>
            )}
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
                {(observing || ascending) && (
                  <button onClick={cutoff} disabled={!flight?.canCutoff}>
                    Cut thrust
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
          {restart && (
            <p role="status">
              This saved flight used the previous mission rules. Start a new run
              to use planned cutoff.
            </p>
          )}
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
          {observing && (
            <section
              className="observation-plan"
              aria-label="Observation flight plan"
            >
              <label>
                Planned cutoff{" "}
                <select
                  value={planned}
                  onChange={(e) => {
                    plan(Number(e.target.value));
                    ask(false);
                  }}
                >
                  {cutoffOptions.map((value) => (
                    <option key={value} value={value}>
                      {value.toFixed(1)} s
                    </option>
                  ))}
                </select>
              </label>
              <dl aria-label="Estimates for planned cutoff">
                <div>
                  <dt>Estimated apogee</dt>
                  <dd>{range("apogee")} m</dd>
                </div>
                <div>
                  <dt>Estimated observation time</dt>
                  <dd>{range("observed")} s</dd>
                </div>
                <div>
                  <dt>Estimated peak imager load</dt>
                  <dd>{range("peakLoad")} m/s²</dd>
                </div>
              </dl>
            </section>
          )}
          {ascending && (
            <section
              className="observation-plan"
              aria-label="Ascent flight plan"
            >
              <label>
                Planned cutoff{" "}
                <select
                  value={ascentPlanned === null ? "burnout" : ascentPlanned}
                  onChange={(e) => {
                    planAscent(
                      e.target.value === "burnout"
                        ? null
                        : Number(e.target.value),
                    );
                    ask(false);
                  }}
                >
                  {ascentCutoffOptions.map((value) => (
                    <option
                      key={value === null ? "burnout" : value}
                      value={value === null ? "burnout" : value}
                    >
                      {value === null ? "Burnout (empty tank)" : `${value.toFixed(1)} s`}
                    </option>
                  ))}
                </select>
              </label>
              <dl aria-label="Estimates for planned cutoff">
                <div>
                  <dt>Estimated apogee</dt>
                  <dd>{ascentRange("apogee", 0)} m</dd>
                </div>
                <div>
                  <dt>Estimated peak speed</dt>
                  <dd>{ascentRange("peakSpeed", 1)} m/s</dd>
                </div>
                <div>
                  <dt>Estimated touchdown</dt>
                  <dd>{ascentRange("touchdown", 1)} s</dd>
                </div>
                <div>
                  <dt>Estimated peak drag</dt>
                  <dd>{ascentRange("peakDrag", 1)} kN</dd>
                </div>
                <div>
                  <dt>Fuel left at cutoff</dt>
                  <dd>{ascentRange("fuelLeft", 0)} kg</dd>
                </div>
              </dl>
            </section>
          )}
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
              className="launch"
              onSubmit={(e) => {
                e.preventDefault();
                if (!called) return;
                if (!asked && doubtful(career, contract, planned)) {
                  ask(true);
                  mara.current?.showModal();
                } else countdown();
              }}
            >
              <label>
                {observing || ascending
                  ? "Call your apogee"
                  : "Call your altitude at T+10 s"}
                <span className="call">
                  <input
                    aria-label={
                      observing || ascending
                        ? "Predicted apogee"
                        : "Predicted altitude"
                    }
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
              if (flight) finish(flight, Number(call));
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
