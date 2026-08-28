import { useState, type CSSProperties } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Bot,
  Check,
  Clock3,
  Shuffle,
  Trophy,
  Users,
} from "lucide-react";
import { AI_STYLES, IDENTITIES } from "../game/content";
import { drawRivalFactions, MODE_RULES } from "../game/engine";
import type { Difficulty, MatchMode } from "../game/types";
import { useAppStore } from "../store";
import { Brand } from "./Brand";
import { Portrait } from "./Portrait";

export function Setup() {
  const { setScreen, newGame } = useAppStore();
  const [mode, setMode] = useState<MatchMode>("quick");
  const [aiCount, setAiCount] = useState(3);
  const [difficulty, setDifficulty] = useState<Difficulty>("sharp");
  const [identity, setIdentity] = useState(0);
  const [matchSeed, setMatchSeed] = useState(() => Date.now() >>> 0);
  const rivalPool = drawRivalFactions(identity, aiCount, matchSeed).rivals;
  return (
    <main className="setup shell">
      <header className="shell-head">
        <button className="back" onClick={() => setScreen("home")}>
          <ArrowLeft /> Back
        </button>
        <Brand compact />
        <span>PRIVATE NETWORK · SOLO</span>
      </header>
      <div className="setup-title">
        <span className="eyebrow">ORGANIZATION FILE / 01</span>
        <h1>Choose your network.</h1>
        <p>
          Build the most valuable empire before the final round.
        </p>
      </div>
      <section className="setup-win-rule">
        <Trophy />
        <span>
          <small>HOW TO WIN</small>
          <b>
            {mode === "rise"
              ? "Complete the five campaign acts"
              : "Finish #1 in Empire Value"}
          </b>
          <p>
            {mode === "rise"
              ? "The Rise teaches the systems through visible objectives, then ends with a final doctrine challenge."
              : `After ${MODE_RULES[mode].rounds} turns each, the highest total wins: cash + blocks + businesses − debt. Missions help your economy but cannot end the match.`}
          </p>
        </span>
      </section>
      <div className="setup-grid">
        <section className="setup-card">
          <div className="card-label">
            <Clock3 /> Match format
          </div>
          <div className="mode-grid">
            {(Object.keys(MODE_RULES) as MatchMode[]).map((key) => (
              <button
                className={mode === key ? "selected" : ""}
                onClick={() => setMode(key)}
                key={key}
              >
                <span>{MODE_RULES[key].label}</span>
                <b>
                  {key === "quick"
                    ? "15–20"
                    : key === "standard"
                      ? "30–45"
                      : key === "rise"
                        ? "45–60"
                        : "60+"}{" "}
                  MIN
                </b>
                <small>{MODE_RULES[key].description}</small>
                {mode === key && <Check />}
              </button>
            ))}
          </div>
        </section>
        <section className="setup-card">
          <div className="card-label">
            <Users /> Your faction
          </div>
          <div className="identity-strip">
            {IDENTITIES.map((person, i) => (
              <button
                key={person.name}
                className={identity === i ? "selected" : ""}
                style={{ "--player": person.color } as CSSProperties}
                onClick={() => setIdentity(i)}
              >
                <Portrait
                  name={person.name}
                  color={person.color}
                  symbol={person.symbol}
                />
                <b>{person.name}</b>
                <small>
                  {person.role}
                  <em>{person.edge}</em>
                  <strong>{person.passive}</strong>
                </small>
              </button>
            ))}
          </div>
        </section>
        <section className="setup-card rivals">
          <div className="card-label">
            <Bot /> Opposition
          </div>
          <div className="opposition-controls">
            <label>
              Players <span>{aiCount + 1}</span>
              <input
                type="range"
                min="1"
                max="3"
                value={aiCount}
                onChange={(e) => setAiCount(+e.target.value)}
              />
            </label>
            <label>
              AI pressure{" "}
              <div className="segmented">
                {(["casual", "sharp", "ruthless"] as Difficulty[]).map((d) => (
                  <button
                    key={d}
                    className={difficulty === d ? "selected" : ""}
                    onClick={() => setDifficulty(d)}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </label>
          </div>
          <div className="rival-preview">
            {rivalPool.map((rival) => {
              const style = AI_STYLES.find(
                (candidate) => candidate.id === rival.aiStyle,
              )!;
              return <div key={rival.name}>
                <Portrait
                  name={rival.name}
                  color={rival.color}
                  symbol={rival.symbol}
                  small
                />
                <p>
                  <b>{rival.shortName} · {style.name}</b>
                  <small>{style.description}</small>
                </p>
              </div>;
            })}
          </div>
          <button
            className="rival-redraw"
            onClick={() =>
              setMatchSeed((current) =>
                ((current ^ Date.now() ^ 0x9e3779b9) + 1) >>> 0,
              )
            }
          >
            <Shuffle /> Redraw rivals
            <small>{aiCount} drawn from {IDENTITIES.length - 1}</small>
          </button>
        </section>
      </div>
      <button
        className="primary launch"
        onClick={() =>
          newGame({
            mode,
            aiCount,
            difficulty,
            identityIndex: identity,
            seed: matchSeed,
          })
        }
      >
        Enter command <ArrowRight />
      </button>
    </main>
  );
}
