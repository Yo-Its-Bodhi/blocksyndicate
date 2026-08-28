import type { CSSProperties } from "react";
import { IDENTITIES } from "../game/content";

export function Portrait({
  name,
  color,
  symbol,
  small = false,
}: {
  name: string;
  color: string;
  symbol: string;
  small?: boolean;
}) {
  const variant =
    name.split("").reduce((sum, char) => sum + char.charCodeAt(0), 0) % 4;
  const avatar = IDENTITIES.find((identity) => identity.name === name)?.avatar;

  return (
    <span
      className={`portrait portrait--${variant} ${avatar ? "portrait--art" : ""} ${small ? "portrait--small" : ""}`}
      style={{ "--portrait": color } as CSSProperties}
      aria-label={`${name} portrait`}
      role="img"
    >
      {avatar ? (
        <img src={avatar} alt="" loading="lazy" draggable={false} />
      ) : (
        <>
          <i className="portrait__field" />
          <i className="portrait__shoulders" />
          <i className="portrait__head" />
          <i className="portrait__hair" />
        </>
      )}
      <b>{symbol}</b>
    </span>
  );
}
