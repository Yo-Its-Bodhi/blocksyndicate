import type { CSSProperties } from "react";
import type { OperatorRole } from "../game/types";

const ROLE_ART: Record<OperatorRole, string> = {
  trader: "/operators/trader.webp",
  engineer: "/operators/engineer.webp",
  fixer: "/operators/fixer.webp",
  auditor: "/operators/auditor.webp",
  strategist: "/operators/strategist.webp",
  security: "/operators/security.webp",
};

const ROLE_ACCENT: Record<OperatorRole, string> = {
  trader: "#e4a54d",
  engineer: "#65aebe",
  fixer: "#ba554d",
  auditor: "#b7c3c8",
  strategist: "#9270c5",
  security: "#d66a3d",
};

export function OperatorPortrait({
  role,
  name,
  callsign,
  size = "card",
}: {
  role: OperatorRole;
  name: string;
  callsign: string;
  size?: "card" | "execution" | "report";
}) {
  return (
    <div
      className={`operator-portrait operator-portrait--${size}`}
      style={{ "--operator-accent": ROLE_ACCENT[role] } as CSSProperties}
      role="img"
      aria-label={`${name}, ${role} specialist`}
    >
      <img
        src={ROLE_ART[role]}
        alt=""
        loading={size === "execution" ? "eager" : "lazy"}
        draggable={false}
      />
      <b aria-hidden="true">{callsign.slice(0, 2).toUpperCase()}</b>
    </div>
  );
}
