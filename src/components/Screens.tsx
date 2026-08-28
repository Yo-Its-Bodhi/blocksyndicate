import {
  ArrowLeft,
  Award,
  Banknote,
  BarChart3,
  Building2,
  Check,
  Crown,
  Eye,
  Handshake,
  Map,
  Medal,
  MousePointer2,
  RotateCcw,
  Settings as SettingsIcon,
  ShieldCheck,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
} from "lucide-react";
import { BLOCKS, IDENTITIES } from "../game/content";
import {
  blockIncome,
  netWorth,
  standings,
  VICTORY_DOCTRINES,
  victoryDoctrineProgress,
} from "../game/engine";
import { useAppStore } from "../store";
import { Brand } from "./Brand";
import { Portrait } from "./Portrait";

const money = (n: number) => `¤${Math.round(n).toLocaleString()}`;
const ordinal = (place: number) =>
  `${place}${place % 10 === 1 && place % 100 !== 11 ? "st" : place % 10 === 2 && place % 100 !== 12 ? "nd" : place % 10 === 3 && place % 100 !== 13 ? "rd" : "th"}`;

function plainLog(text: string) {
  const firstSentence = text.match(/^.*?\.(?=\s|$)/)?.[0];
  return firstSentence ?? text;
}
const ShellHeader = ({ title }: { title: string }) => {
  const setScreen = useAppStore((s) => s.setScreen);
  return (
    <header className="shell-head">
      <button className="back" onClick={() => setScreen("home")}>
        <ArrowLeft /> Back
      </button>
      <Brand compact />
      <span>{title}</span>
    </header>
  );
};

export function HowToPlay() {
  const setScreen = useAppStore((s) => s.setScreen);
  return (
    <main className="shell info-screen">
      <ShellHeader title="CITY BRIEFING" />
      <section className="info-hero">
        <span className="eyebrow">90-SECOND BRIEFING</span>
        <h1>
          The city rewards nerve.
          <br />
          It remembers excess.
        </h1>
        <p>
          The point is simple: finish with the highest Empire Value. Your score
          is cash plus blocks and businesses, minus debt. Missions, district
          reach and faction abilities help that economy; they do not secretly
          win normal matches.
        </p>
        <button className="primary" onClick={() => setScreen("setup")}>
          Start a quick game
        </button>
      </section>
      <div className="lesson-grid">
        <article>
          <span>01</span>
          <ShieldCheck />
          <h2>Know the finish line</h2>
          <p>
            Every player gets the same number of turns. Quick gives 12 each,
            Standard 20 and Empire 30. Highest Empire Value wins after the final
            round.
          </p>
        </article>
        <article>
          <span>02</span>
          <MousePointer2 />
          <h2>Run an optional mission</h2>
          <p>
            Spend cash to send a matching specialist for money, reach or
            economic advantages—or skip free. Missions support your empire but
            do not move your piece.
          </p>
        </article>
        <article>
          <span>03</span>
          <Map />
          <h2>Choose where to move</h2>
          <p>
            Reveal movement, then choose between the named free landing or an
            Express landing two blocks farther for the quoted fare.
          </p>
        </article>
        <article>
          <span>04</span>
          <Building2 />
          <h2>Buy and build value</h2>
          <p>
            Blocks and businesses increase Empire Value and generate income.
            Match businesses to district tastes; three blocks also secure a
            district multiplier.
          </p>
        </article>
        <article>
          <span>05</span>
          <Handshake />
          <h2>Manage Heat</h2>
          <p>
            Aggressive plays raise Heat. Audit and counter-intelligence can cool
            the network; crossing the red line triggers seizures, lost trust,
            and damaged district reach.
          </p>
        </article>
      </div>
      <section className="rules-strip">
        <div>
          <ShieldCheck />
          <span>
            <b>No hidden AI advantages</b>
            <small>
              Every opponent uses the same money and movement rules.
            </small>
          </span>
        </div>
        <div>
          <Sparkles />
          <span>
            <b>The city transforms</b>
            <small>
              Businesses rise, lights switch on and districts change hands.
            </small>
          </span>
        </div>
        <div>
          <Crown />
          <span>
            <b>Choose the ending</b>
            <small>
              Win through liquidity, infrastructure, civic coalition, survival,
              or the highest closing valuation.
            </small>
          </span>
        </div>
      </section>
    </main>
  );
}

const demoLeaders = [
  {
    name: "Lucia Park",
    tag: "LP",
    value: 8420,
    wins: 18,
    businesses: 143,
    trend: "+2",
  },
  {
    name: "Owen Slate",
    tag: "OS",
    value: 7990,
    wins: 16,
    businesses: 129,
    trend: "—",
  },
  {
    name: "Priya March",
    tag: "PM",
    value: 7615,
    wins: 14,
    businesses: 151,
    trend: "+4",
  },
  {
    name: "Cal Rook",
    tag: "CR",
    value: 7320,
    wins: 13,
    businesses: 112,
    trend: "-1",
  },
  {
    name: "June Sterling",
    tag: "JS",
    value: 7105,
    wins: 12,
    businesses: 98,
    trend: "+1",
  },
];
export function Leaderboard() {
  const career = useAppStore((s) => s.career);
  const rows = [
    ...(career.games
      ? [
          {
            name: "Your Registry",
            tag: "YOU",
            value: career.biggestEmpire,
            wins: career.wins,
            businesses: career.businessesBuilt,
            trend: "LOCAL",
          },
        ]
      : []),
    ...demoLeaders,
  ].sort((a, b) => b.value - a.value);
  return (
    <main className="shell registry">
      <ShellHeader title="SYNDICATE REGISTRY" />
      <div className="registry-title">
        <span className="eyebrow">NEW CARTHAGE FINANCIAL · LOCAL EDITION</span>
        <h1>The city’s sharpest ledgers.</h1>
        <p>
          Sample rivals set the pace. Your verified browser record appears as{" "}
          <b>LOCAL</b>.
        </p>
      </div>
      <div className="podium">
        {rows.slice(0, 3).map((r, i) => (
          <article key={r.name} className={`place-${i + 1}`}>
            <span className="medal">
              <Medal />
            </span>
            <i>{r.tag}</i>
            <small>#{i + 1} CITYWIDE</small>
            <h2>{r.name}</h2>
            <b>{money(r.value)}</b>
            <em>HIGHEST EMPIRE</em>
          </article>
        ))}
      </div>
      <section className="registry-table">
        <header>
          <span>POSITION / PLAYER</span>
          <span>RECORD EMPIRE</span>
          <span>WINS</span>
          <span>BUSINESSES</span>
          <span>MOVEMENT</span>
        </header>
        {rows.map((r, i) => (
          <div key={r.name} className={r.tag === "YOU" ? "local" : ""}>
            <strong>{(i + 1).toString().padStart(2, "0")}</strong>
            <i>{r.tag}</i>
            <b>
              {r.name}
              {r.tag === "YOU" && <small> YOUR BROWSER</small>}
            </b>
            <span>{money(r.value)}</span>
            <span>{r.wins}</span>
            <span>{r.businesses}</span>
            <em>{r.trend}</em>
          </div>
        ))}
      </section>
      <p className="demo-note">
        Demo competitors are presentation data only and are kept separate from
        your persisted career record.
      </p>
    </main>
  );
}

export function Career() {
  const c = useAppStore((s) => s.career);
  const mastery = c.factionMastery ?? {};
  const stats = [
    ["Games", c.games],
    ["Wins", c.wins],
    ["Win rate", c.games ? `${Math.round((c.wins / c.games) * 100)}%` : "—"],
    ["Lifetime revenue", money(c.lifetimeRevenue)],
    ["Blocks purchased", c.blocksPurchased],
    ["Businesses built", c.businessesBuilt],
    ["Landmarks", c.landmarksBuilt],
    ["Biggest empire", money(c.biggestEmpire)],
    ["Bankruptcies", c.bankruptcies],
    ["District captures", c.districtCaptures],
  ];
  return (
    <main className="shell career">
      <ShellHeader title="PRIVATE CAREER FILE" />
      <section className="career-card">
        <div className="career-seal">
          BS<span>REGISTRY</span>
        </div>
        <div>
          <span className="eyebrow">CAREER FILE / LOCAL STORAGE</span>
          <h1>Unregistered Operator</h1>
          <p>Build your first empire to sign the city record.</p>
        </div>
        <strong>
          {c.wins}
          <small>VICTORIES</small>
        </strong>
      </section>
      <div className="career-stats">
        {stats.map(([label, value], i) => (
          <article key={String(label)}>
            <span>0{i + 1}</span>
            <small>{label}</small>
            <b>{value}</b>
          </article>
        ))}
      </div>
      <section className="faction-mastery">
        <header>
          <span>
            <small>NETWORK ARCHIVE</small>
            <h2>Faction mastery</h2>
          </span>
          <p>Every completed campaign signs another organization file.</p>
        </header>
        <div>
          {IDENTITIES.map((faction) => {
            const record = mastery[faction.id];
            const level = Math.min(
              5,
              Math.floor((record?.games ?? 0) / 2) +
                Math.min(2, record?.wins ?? 0),
            );
            return (
              <article
                key={faction.id}
                className={record?.games ? "active" : ""}
                style={{ "--faction": faction.color } as React.CSSProperties}
              >
                <Portrait
                  name={faction.name}
                  color={faction.color}
                  symbol={faction.symbol}
                  small
                />
                <span>
                  <small>{faction.shortName} · MASTERY {level}/5</small>
                  <b>{faction.name}</b>
                  <em>{faction.edge}</em>
                </span>
                <dl>
                  <div><dt>RUNS</dt><dd>{record?.games ?? 0}</dd></div>
                  <div><dt>WINS</dt><dd>{record?.wins ?? 0}</dd></div>
                  <div><dt>BEST</dt><dd>{money(record?.bestEmpire ?? 0)}</dd></div>
                </dl>
                <footer>
                  {record?.doctrines.length
                    ? record.doctrines.map((doctrine) => (
                        <span key={doctrine}>{doctrine}</span>
                      ))
                    : "NO DOCTRINE SIGNED"}
                </footer>
              </article>
            );
          })}
        </div>
      </section>
      <section className="career-awards">
        <h2>Registry distinctions</h2>
        <div>
          <article className={c.wins ? "earned" : ""}>
            <Trophy />
            <b>First Signature</b>
            <small>Win one game</small>
          </article>
          <article className={c.businessesBuilt >= 10 ? "earned" : ""}>
            <Building2 />
            <b>Street Level</b>
            <small>Build 10 businesses</small>
          </article>
          <article className={c.biggestEmpire >= 5000 ? "earned" : ""}>
            <Banknote />
            <b>Capital Weight</b>
            <small>Reach ¤5,000 empire value</small>
          </article>
          <article className={c.landmarksBuilt ? "earned" : ""}>
            <Award />
            <b>Skyline Clause</b>
            <small>Complete a landmark</small>
          </article>
        </div>
      </section>
    </main>
  );
}

export function Settings() {
  const { settings, setSettings, clearSave } = useAppStore();
  return (
    <main className="shell settings-screen">
      <ShellHeader title="SETTINGS" />
      <section className="settings-panel">
        <div className="settings-heading">
          <SettingsIcon />
          <span>
            <span className="eyebrow">SYSTEM / PREFERENCES</span>
            <h1>Tune the table.</h1>
          </span>
        </div>
        <SettingToggle
          title="Mute all"
          description="Silence every audio layer"
          checked={settings.muted}
          onChange={(v) => setSettings({ muted: v })}
        />
        <SettingToggle
          title="Music"
          description="Adaptive score architecture"
          checked={settings.music}
          onChange={(v) => setSettings({ music: v })}
        />
        <SettingToggle
          title="Sound effects"
          description="Movement, construction and income cues"
          checked={settings.sfx}
          onChange={(v) => setSettings({ sfx: v })}
        />
        <SettingToggle
          title="City ambience"
          description="Traffic and environmental bed"
          checked={settings.ambience}
          onChange={(v) => setSettings({ ambience: v })}
        />
        <SettingToggle
          title="Reduced motion"
          description="Shorten travel and construction animations"
          checked={settings.reducedMotion}
          onChange={(v) => setSettings({ reducedMotion: v })}
        />
        <SettingToggle
          title="Contextual hints"
          description="Show concise guidance during play"
          checked={settings.hints}
          onChange={(v) => setSettings({ hints: v })}
        />
        <div className="settings-row">
          <span>
            <b>Interface text</b>
            <small>Persistent game-wide readability</small>
          </span>
          <div className="segmented text-scale">
            {(["standard", "large", "largest"] as const).map((scale) => (
              <button
                key={scale}
                className={settings.textScale === scale ? "selected" : ""}
                onClick={() => setSettings({ textScale: scale })}
              >
                {scale === "standard" ? "A" : scale === "large" ? "A+" : "A++"}
              </button>
            ))}
          </div>
        </div>
        <div className="settings-row">
          <span>
            <b>Game speed</b>
            <small>AI and transition pace</small>
          </span>
          <div className="segmented">
            {([1, 2, 3] as const).map((n) => (
              <button
                key={n}
                className={settings.speed === n ? "selected" : ""}
                onClick={() => setSettings({ speed: n })}
              >
                {n}×
              </button>
            ))}
          </div>
        </div>
        <button className="danger-line" onClick={clearSave}>
          <RotateCcw /> Clear saved match{" "}
          <small>Career record is preserved</small>
        </button>
      </section>
    </main>
  );
}
function SettingToggle({
  title,
  description,
  checked,
  onChange,
}: {
  title: string;
  description: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="settings-row">
      <span>
        {checked ? <Volume2 /> : <VolumeX />}
        <b>{title}</b>
        <small>{description}</small>
      </span>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      <i />
    </label>
  );
}

export function Victory() {
  const { game, setScreen, newGame } = useAppStore();
  if (!game) return null;
  const leaders = standings(game);
  const winner =
    leaders.find((leader) => leader.player.id === game.winnerId) ?? leaders[0]!;
  const doctrine = VICTORY_DOCTRINES[game.victoryPath ?? "economic"];
  const human = game.players.find((p) => !p.isAI);
  const humanStanding = leaders.findIndex((leader) => leader.player.id === human?.id);
  const winnerResources = game.resources[winner.player.id];
  const winnerReach = Object.values(game.districtReach[winner.player.id] ?? {});
  const broadDistricts = winnerReach.filter((reach) => reach >= 18).length;
  const totalReach = winnerReach.reduce((sum, reach) => sum + reach, 0);
  const tierThreeFronts = Object.values(game.owned).filter(
    (owned) => owned.ownerId === winner.player.id && owned.level === 3,
  ).length;
  const isObjectiveVictory = ["liquidity", "infrastructure", "coalition"].includes(
    game.victoryPath ?? "",
  );
  const winFacts =
    game.victoryPath === "liquidity"
      ? [
          `Liquidity ${winnerResources?.liquidity ?? 0} / 92`,
          `Total district reach ${totalReach} / 110`,
        ]
      : game.victoryPath === "infrastructure"
        ? [
            `Compute ${winnerResources?.compute ?? 0} / 92`,
            `Fully upgraded businesses ${tierThreeFronts} / 4`,
          ]
        : game.victoryPath === "coalition"
          ? [
              `Influence ${winnerResources?.influence ?? 0} / 92`,
              `Trust ${winnerResources?.trust ?? 0} / 72`,
              `Districts with 18+ reach ${broadDistricts} / 3`,
            ]
          : game.victoryPath === "survival"
            ? ["Every rival went bankrupt"]
            : [`Highest net worth at the turn limit: ${money(winner.worth)}`];
  const humanClosest = human
    ? [...victoryDoctrineProgress(game, human.id)].sort(
        (a, b) => b.progress - a.progress,
      )[0]
    : null;
  const biggest = game.stats.biggestPurchase;
  const bestBlock = Object.values(game.owned).sort(
    (a, b) => blockIncome(game, b.blockId) - blockIncome(game, a.blockId),
  )[0];
  const story = game.logs
    .filter(
      (l) => l.kind === "event" || l.kind === "control" || l.kind === "build",
    )
    .slice(0, 3)
    .reverse();
  const identityIndex = Math.max(
    0,
    IDENTITIES.findIndex((i) => i.name === human?.name),
  );
  return (
    <main className="victory-screen">
      <div className="victory-city" />
      <header>
        <Brand compact />
        <span>FINAL CITY REGISTRY · ROUND {game.round}</span>
      </header>
      <section
        className="victory-hero"
        style={{ "--winner": winner.player.color } as React.CSSProperties}
      >
        <span className="victory-crown">
          <Crown />
        </span>
        <small>THE CITY RECOGNIZES</small>
        <h1>
          THE
          <br />
          <i>SYNDICATE</i>
        </h1>
        <div className="winner-badge">
          <b>{winner.player.symbol}</b>
          <span>
            <strong>{winner.player.name}</strong>
            <small>{winner.player.identity}</small>
          </span>
        </div>
        <p>{doctrine.label}</p>
        <em>{money(winner.worth)}</em>
        <span className="victory-margin">{doctrine.description}</span>
      </section>
      <section
        className="victory-explained"
        style={{ "--winner": winner.player.color } as React.CSSProperties}
      >
        <header>
          <small>WHY THE GAME ENDED</small>
          <h2>{winner.player.name} completed {doctrine.label}</h2>
          <p>
            {isObjectiveVictory
              ? "This was an objective victory, not a cash-ranking victory. Completing all requirements below ends the match immediately, even if another player has more net worth."
              : game.victoryPath === "survival"
                ? "This was a survival victory. The last solvent organization wins immediately."
                : "The turn limit was reached, so the organization with the highest net worth won."}
          </p>
        </header>
        <div className="victory-requirements">
          {winFacts.map((fact) => (
            <span key={fact}>
              <Check /> {fact}
            </span>
          ))}
        </div>
        {human && humanStanding >= 0 && (
          <footer>
            <b>Your result: {ordinal(humanStanding + 1)} of {leaders.length} · {money(leaders[humanStanding]!.worth)} net worth</b>
            {game.mode === "rise" && humanClosest ? (
              <span>
                Your closest objective was {humanClosest.label} at {humanClosest.progress}%.
              </span>
            ) : (
              <span>Empire Value = cash + blocks + businesses − debt.</span>
            )}
          </footer>
        )}
      </section>
      <div className="standings-label">
        <b>NET WORTH AT GAME END</b>
        <span>{isObjectiveVictory ? "Ranking shown for context—the completed objective decided the winner." : "This ranking decided the winner."}</span>
      </div>
      <section className="final-standings">
        {leaders.map((l, i) => (
          <article
            key={l.player.id}
            style={{ "--player": l.player.color } as React.CSSProperties}
          >
            <span>{i + 1}</span>
            <i>{l.player.symbol}</i>
            <b>
              {l.player.name}
              <small>
                {l.blocks} BLOCKS · {l.control} DISTRICTS ·{" "}
                {money(game.stats.revenue[l.player.id] ?? 0)} REVENUE
              </small>
            </b>
            <strong>{money(l.worth)}</strong>
          </article>
        ))}
      </section>
      <section className="match-awards">
        <article>
          <Award />
          <small>BOLDEST PURCHASE</small>
          <b>{biggest?.name ?? "Nobody blinked"}</b>
          <span>{biggest ? money(biggest.value) : "—"}</span>
        </article>
        <article>
          <BarChart3 />
          <small>BEST ADDRESS</small>
          <b>
            {bestBlock
              ? BLOCKS.find((b) => b.id === bestBlock.blockId)?.name
              : "Unclaimed city"}
          </b>
          <span>
            {bestBlock
              ? `${money(blockIncome(game, bestBlock.blockId))}/turn`
              : "—"}
          </span>
        </article>
        <article>
          <Eye />
          <small>WINNING CONDITION</small>
          <b>{isObjectiveVictory ? "Completed objective" : "Highest Empire Value"}</b>
          <span>
            {doctrine.label} · {winFacts.join(" · ")}
          </span>
        </article>
      </section>
      <section className="city-obituary">
        <header>
          <span>THE FINAL TURNS</span>
          <h2>What happened just before the win</h2>
        </header>
        <div>
          {story.length ? (
            story.map((entry, index) => (
              <article key={entry.id}>
                <small>
                  TURNING POINT {index + 1} · TURN {entry.turn}
                </small>
                <p>{plainLog(entry.text)}</p>
              </article>
            ))
          ) : (
            <article>
              <small>FINAL WIRE</small>
              <p>
                Capital moved quietly. By closing bell, the registry told the
                whole story.
              </p>
            </article>
          )}
        </div>
        <footer>
          <small>MARKET CONDITIONS</small>
          <p>{game.marketHistory.slice(0, 4).join("  /  ")}</p>
        </footer>
      </section>
      <div className="victory-actions">
        <button
          className="primary"
          onClick={() =>
            newGame({
              mode: game.mode,
              aiCount: game.players.length - 1,
              difficulty:
                game.players.find((p) => p.isAI)?.difficulty ?? "sharp",
              identityIndex,
            })
          }
        >
          Run it back
        </button>
        <button className="secondary" onClick={() => setScreen("home")}>
          Return to city
        </button>
      </div>
    </main>
  );
}
