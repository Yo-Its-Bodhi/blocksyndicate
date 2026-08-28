import {
  Activity,
  ArrowRight,
  Cpu,
  Eye,
  Flame,
  Radio,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { DISTRICTS, IDENTITIES } from "../game/content";
import {
  operationSuccessChance,
  organizationRank,
  victoryDoctrineProgress,
} from "../game/engine";
import { OPERATIONS } from "../game/operations";
import type { GameState } from "../game/types";
import { OperatorPortrait } from "./OperatorPortrait";

const money = (value: number) => `¤${Math.round(value).toLocaleString()}`;
const outcome = (values: object) =>
  Object.entries(values)
    .map(([key, value]) => {
      const amount = Number(value);
      const label = key === "cash" ? "CASH" : key.toUpperCase();
      return `${label} ${amount > 0 ? "+" : ""}${amount}`;
    })
    .join(" · ");

export function EpochPlanning({
  game,
  onCommit,
  onSkip,
}: {
  game: GameState;
  onCommit: (
    operationId: string,
    operatorId: string,
    districtId: string,
  ) => void;
  onSkip: () => void;
}) {
  const player = game.players[game.currentPlayerIndex]!;
  const available = game.crew.filter(
    (member) => member.ownerId === player.id && member.status === "ready",
  );
  const [operationId, setOperationId] = useState(OPERATIONS[0]!.id);
  const operation = OPERATIONS.find((item) => item.id === operationId)!;
  const matching = useMemo(
    () =>
      [...available].sort(
        (a, b) =>
          Number(b.role === operation.role) -
            Number(a.role === operation.role) || b.skill - a.skill,
      ),
    [available, operation.role],
  );
  const [operatorId, setOperatorId] = useState(matching[0]?.id ?? "");
  const [districtId, setDistrictId] = useState(game.hotDistrictId);
  useEffect(() => setOperatorId(matching[0]?.id ?? ""), [operationId]);
  const selected = available.find((member) => member.id === operatorId);
  const doctrines = victoryDoctrineProgress(game, player.id);
  return (
    <div
      className="epoch-stage"
      role="dialog"
      aria-modal="true"
      aria-labelledby="epoch-command-title"
    >
      <section className="epoch-command">
        <header>
          <div className="epoch-number">
            <small>EPOCH</small>
            <b>{game.epoch.toString().padStart(2, "0")}</b>
          </div>
          <div>
            <span>STEP 1 OF YOUR TURN / OPTIONAL SIDE MISSION</span>
            <h1 id="epoch-command-title">Send an operator—or skip.</h1>
            <p>
              This can earn resources and district reach. It does not move your
              piece or directly win a normal match.
            </p>
          </div>
          <Radio />
        </header>
        <aside className="mission-explainer" aria-label="How operator missions work">
          <b>YOUR TURN</b>
          <span className="active"><strong>1</strong><em>Side mission<small>optional</small></em></span>
          <ArrowRight />
          <span><strong>2</strong><em>City move<small>choose a destination</small></em></span>
          <ArrowRight />
          <span><strong>3</strong><em>Property<small>buy, build, or act</small></em></span>
          <p>Pick a mission, its matching specialist, and a district. Sending them costs cash and can succeed or fail. Skipping is free.</p>
        </aside>
        <div className="epoch-body">
          <section className="operation-column">
            <div className="command-label">
              <Activity /> A / CHOOSE A SIDE MISSION
            </div>
            <div className="operation-grid">
              {OPERATIONS.map((item) => (
                <button
                  key={item.id}
                  className={item.id === operationId ? "selected" : ""}
                  disabled={
                    player.cash < item.cost ||
                    !available.some((member) => member.role === item.role)
                  }
                  onClick={() => setOperationId(item.id)}
                >
                  <span>{item.category}</span>
                  <b>{item.name}</b>
                  <p>
                    {item.description}
                    <strong>Success: {outcome(item.rewards)}</strong>
                    <strong className="failure">
                      Failure: {outcome(item.failure)}
                    </strong>
                  </p>
                  <footer>
                    <em>{money(item.cost)}</em>
                    <small>
                      {item.id === operationId && selected
                        ? `FORECAST ${Math.round(
                            operationSuccessChance(
                              game,
                              player.id,
                              item.id,
                              selected.id,
                            ) * 100,
                          )}%`
                        : `RISK ${item.risk}`}
                    </small>
                  </footer>
                </button>
              ))}
            </div>
          </section>
          <section className="assignment-column">
            <div className="command-label">
              <Users /> B / CHOOSE THE SPECIALIST
            </div>
            <div className="operator-deck">
              {matching.map((member) => (
                <button
                  key={member.id}
                  className={member.id === operatorId ? "selected" : ""}
                  onClick={() => setOperatorId(member.id)}
                  style={
                    { "--nerve": `${member.nerve}%` } as React.CSSProperties
                  }
                >
                  <OperatorPortrait
                    role={member.role}
                    name={member.name}
                    callsign={member.callsign}
                  />
                  <span>
                    <small>
                      {member.role} ·{" "}
                      {member.role === operation.role
                        ? "specialist"
                        : "cross-role"}
                    </small>
                    <b>{member.name}</b>
                    <em>
                      “{member.callsign}” · {member.successes}/
                      {member.operations} cleared
                      {member.scars[0] ? ` · ${member.scars[0]}` : ""}
                    </em>
                  </span>
                  <dl>
                    <div>
                      <dt>SKILL</dt>
                      <dd>{member.skill}</dd>
                    </div>
                    <div>
                      <dt>LOYALTY</dt>
                      <dd>{member.loyalty}</dd>
                    </div>
                    <div>
                      <dt>NERVE</dt>
                      <dd>{member.nerve}</dd>
                    </div>
                  </dl>
                </button>
              ))}
            </div>
            <div className="command-label district-label">
              <Eye /> C / CHOOSE WHERE TO BUILD REACH
            </div>
            <div className="district-targets">
              {DISTRICTS.map((district) => (
                <button
                  key={district.id}
                  className={district.id === districtId ? "selected" : ""}
                  style={
                    {
                      "--district-target": district.accent,
                    } as React.CSSProperties
                  }
                  onClick={() => setDistrictId(district.id)}
                >
                  <i />
                  {district.name}
                  {district.id === game.hotDistrictId && <small>HOT</small>}
                </button>
              ))}
            </div>
            {game.mode === "rise" ? (
              <div
                className="doctrine-routes"
                aria-label="Rise finale objective progress"
              >
                {doctrines.map((doctrine) => (
                  <article key={doctrine.id}>
                    <span>
                      <b>{doctrine.label}</b>
                      <em>{doctrine.progress}%</em>
                    </span>
                    <i>
                      <u style={{ width: `${doctrine.progress}%` }} />
                    </i>
                    <small>{doctrine.detail}</small>
                  </article>
                ))}
              </div>
            ) : (
              <div className="mission-purpose">
                <b>WHY RUN MISSIONS?</b>
                <span>
                  They improve cash, deal power, rent and district income. They
                  support the real goal: finish #1 in Empire Value.
                </span>
              </div>
            )}
          </section>
        </div>
        <footer className="epoch-commit">
          <div>
            <ShieldCheck />
            <span>
              <small>MISSION SUMMARY</small>
              <b>
                {selected
                  ? `${selected.callsign} / ${operation.name} / ${DISTRICTS.find((d) => d.id === districtId)?.name}`
                  : "No eligible operator"}
              </b>
            </span>
          </div>
          <span className="epoch-actions">
            <button className="stay-dark" onClick={onSkip}>
              Skip mission <small>go to city move</small>
            </button>
            <button
              className="primary"
              disabled={!operatorId || player.cash < operation.cost}
              onClick={() => onCommit(operation.id, operatorId, districtId)}
            >
              Send operator <ArrowRight />
            </button>
          </span>
        </footer>
      </section>
    </div>
  );
}

export function EpochExecution({ game }: { game: GameState }) {
  const plan = game.plannedOperation;
  if (!plan) return null;
  const operation = OPERATIONS.find((item) => item.id === plan.operationId)!;
  const operator = game.crew.find((member) => member.id === plan.operatorId)!;
  const district = DISTRICTS.find((item) => item.id === plan.targetDistrictId)!;
  return (
    <div className="execution-stage" role="status" aria-live="polite">
      <div className="execution-scan" />
      <section>
        <header>
          <Radio />
          <span>LIVE EPOCH / ENCRYPTED FIELD CHANNEL</span>
          <b>01:42</b>
        </header>
        <div className="execution-operator">
          <OperatorPortrait
            role={operator.role}
            name={operator.name}
            callsign={operator.callsign}
            size="execution"
          />
          <span>
            <small>{operator.role} / FIELD ACTIVE</small>
            <h2>{operator.name}</h2>
            <p>
              “{operator.callsign}” is moving on {district.name}.
            </p>
          </span>
        </div>
        <div className="execution-route">
          <span />
          <i />
          <i />
          <i />
          <b>{operation.name}</b>
          <small>Orders are now in motion</small>
        </div>
        <footer>
          <Flame /> Risk {operation.risk}{" "}
          <span>Limited intervention channel armed</span>
        </footer>
      </section>
    </div>
  );
}

export function EpochSettlement({
  game,
  onClose,
}: {
  game: GameState;
  onClose: () => void;
}) {
  const report = game.epochReport;
  if (!report) return null;
  const operator = game.crew.find((member) => member.id === report.operatorId)!;
  const operation = OPERATIONS.find((item) => item.id === report.operationId)!;
  const district = DISTRICTS.find(
    (item) => item.id === report.targetDistrictId,
  )!;
  return (
    <div
      className="settlement-stage"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settlement-title"
    >
      <section
        className={`settlement-report ${report.success ? "success" : "failure"}`}
      >
        <header>
          <span>
            NEW CARTHAGE LEDGER / EPOCH {game.epoch.toString().padStart(2, "0")}
          </span>
          <button aria-label="Continue to city route" onClick={onClose}>
            <X />
          </button>
        </header>
        <div className="settlement-verdict">
          <small>
            {report.success ? "OPERATION CLEARED" : "OPERATION COMPROMISED"}
          </small>
          <h1 id="settlement-title">{report.headline}</h1>
          <p>{report.summary}</p>
        </div>
        <div className="settlement-grid">
          <article>
            <OperatorPortrait
              role={operator.role}
              name={operator.name}
              callsign={operator.callsign}
              size="report"
            />
            <span>
              <small>OPERATOR</small>
              <b>{operator.name}</b>
              <em>
                {operator.loyalty} loyalty · {operator.status} ·{" "}
                {operator.successes}/{operator.operations} cleared
              </em>
            </span>
          </article>
          <article>
            <Sparkles />
            <span>
              <small>ASSIGNMENT</small>
              <b>{operation.name}</b>
              <em>{district.name}</em>
            </span>
          </article>
        </div>
        <div className="settlement-changes">
          {report.changes.map((change) => (
            <span key={change}>{change}</span>
          ))}
        </div>
        <footer>
          <p>
            <b>The side mission is complete.</b>
            <span>
              These are its effects. Next, choose where your piece moves in New
              Carthage.
            </span>
          </p>
          <button className="primary" onClick={onClose}>
            Continue to city move <ArrowRight />
          </button>
        </footer>
      </section>
    </div>
  );
}

export function ResourceRibbon({ game }: { game: GameState }) {
  const player = game.players[game.currentPlayerIndex]!;
  const r = game.resources[player.id];
  const rank = organizationRank(game, player.id);
  const faction = IDENTITIES.find(
    (candidate) =>
      candidate.id === player.factionId || candidate.name === player.name,
  );
  if (!r) return null;
  return (
    <div className="resource-ribbon">
      <span>
        <Activity />
        <small>LIQUIDITY</small>
        <b>{r.liquidity}</b>
      </span>
      <span>
        <Users />
        <small>INFLUENCE</small>
        <b>{r.influence}</b>
      </span>
      <span>
        <Cpu />
        <small>COMPUTE</small>
        <b>{r.compute}</b>
      </span>
      <span>
        <ShieldCheck />
        <small>TRUST</small>
        <b>{r.trust}</b>
      </span>
      <span className={r.heat > 45 ? "danger" : ""}>
        <Flame />
        <small>HEAT</small>
        <b>{r.heat}</b>
      </span>
      <span className="organization-rank">
        <Sparkles />
        <small>HQ · LVL {rank.level}</small>
        <b>{rank.name}</b>
        <i>
          <u style={{ width: `${rank.progress}%` }} />
        </i>
      </span>
      {faction && (
        <span className="faction-edge" title={faction.passive}>
          <Sparkles />
          <small>{faction.shortName} · FACTION EDGE</small>
          <b>{faction.edge}</b>
        </span>
      )}
    </div>
  );
}
