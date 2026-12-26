import { useState } from "react";
import { FlaskConical } from "lucide-react";
import { Header } from "./Header";
import {
  backgrounds,
  recruit,
  type Background,
  type Career,
} from "./game/career";

export function Recruit({ start }: { start: (career: Career) => void }) {
  const [name, setName] = useState("");
  const [background, choose] = useState<Background>("propulsion");
  return (
    <>
      <Header>
        <a className="button" href="#sandbox">
          <FlaskConical />
          Sandbox
        </a>
      </Header>
      <main className="wrap recruit">
        <h1>Your first day at Meridian</h1>
        <p>
          You start as an intern on the test stand. Take contracts, build
          rockets, call your shots and work your way up to Mission Director.
        </p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            start(recruit(name, background));
          }}
        >
          <label>
            Name on your badge
            <input
              value={name}
              maxLength={24}
              placeholder="Rookie"
              autoComplete="off"
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <fieldset>
            <legend>Background</legend>
            {(Object.keys(backgrounds) as Background[]).map((id) => (
              <label key={id} className="choice">
                <input
                  type="radio"
                  name="background"
                  checked={background === id}
                  onChange={() => choose(id)}
                />
                <b>{backgrounds[id].name}</b>
                {backgrounds[id].perk}
              </label>
            ))}
          </fieldset>
          <button className="primary">Start career</button>
        </form>
      </main>
    </>
  );
}
