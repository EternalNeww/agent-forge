import { useId } from "react";

/** Parked. The silhouettes stay in the repo and are not rendered. */
export const botShapes = [
  "circle",
  "cloud",
  "clover",
  "drop",
  "bean",
  "triangle",
  "gear",
  "square",
  "star",
  "pebble",
  "pentagon",
  "blob",
] as const;

export type BotShape = (typeof botShapes)[number];

const turns = [-12, 8, -6, 14, -16, 10, -8, -15, 6, -10, 12, 4];

export function shapeFor(seed: string): BotShape {
  let hash = 0;
  for (let index = 0; index < seed.length; index += 1) {
    hash = (hash * 33 + seed.charCodeAt(index)) >>> 0;
  }
  return botShapes[hash % botShapes.length] ?? "circle";
}

export function tiltFor(seed: string) {
  let hash = 0;
  for (let index = 0; index < seed.length; index += 1) {
    hash = (hash * 17 + seed.charCodeAt(index)) >>> 0;
  }
  return turns[hash % turns.length] ?? 0;
}

function Gear() {
  return (
    <g>
      <ellipse cx="50" cy="50" rx="22" ry="22" />
      {Array.from({ length: 6 }, (_, index) => {
        const angle = (index / 6) * Math.PI * 2;
        return (
          <ellipse
            key={index}
            cx={50 + Math.cos(angle) * 24}
            cy={50 + Math.sin(angle) * 24}
            rx="13"
            ry="13"
          />
        );
      })}
    </g>
  );
}

function Body({ shape }: { shape: BotShape }) {
  if (shape === "circle") return <ellipse cx="50" cy="50" rx="38" ry="38" />;
  if (shape === "cloud") {
    return (
      <g>
        <ellipse cx="34" cy="58" rx="18" ry="16" />
        <ellipse cx="52" cy="46" rx="22" ry="20" />
        <ellipse cx="70" cy="58" rx="18" ry="15" />
      </g>
    );
  }
  if (shape === "clover") {
    return (
      <g>
        <ellipse cx="36" cy="36" rx="16" ry="16" />
        <ellipse cx="64" cy="36" rx="16" ry="16" />
        <ellipse cx="36" cy="64" rx="16" ry="16" />
        <ellipse cx="64" cy="64" rx="16" ry="16" />
        <ellipse cx="50" cy="50" rx="14" ry="14" />
      </g>
    );
  }
  if (shape === "drop") {
    return <path d="M50 12C50 12 82 46 82 64a32 32 0 1 1-64 0C18 46 50 12 50 12Z" />;
  }
  if (shape === "bean") return <ellipse cx="50" cy="52" rx="40" ry="24" />;
  if (shape === "triangle") {
    return <path d="M50 16c14 0 36 52 24 64-12 10-36 10-48 0C14 68 36 16 50 16Z" />;
  }
  if (shape === "gear") return <Gear />;
  if (shape === "square") return <rect x="18" y="18" width="64" height="64" rx="22" />;
  if (shape === "star") {
    return (
      <path
        d="M50 8 61 36 90 38 68 56 76 86 50 70 24 86 32 56 10 38 39 36Z"
        stroke="inherit"
        strokeWidth="10"
        strokeLinejoin="round"
      />
    );
  }
  if (shape === "pebble") {
    return (
      <path
        d="M50 14 78 30 82 58 62 84 32 82 16 56 24 30Z"
        stroke="inherit"
        strokeWidth="12"
        strokeLinejoin="round"
      />
    );
  }
  if (shape === "pentagon") {
    return (
      <path
        d="M50 12 84 38 72 80 28 80 16 38Z"
        stroke="inherit"
        strokeWidth="12"
        strokeLinejoin="round"
      />
    );
  }
  return (
    <g>
      <ellipse cx="40" cy="46" rx="20" ry="18" />
      <ellipse cx="62" cy="42" rx="16" ry="15" />
      <ellipse cx="54" cy="62" rx="24" ry="18" />
    </g>
  );
}

export function Bot({
  shape = "circle",
  color = "grey",
  rotate = 0,
  selected = false,
  eyeX = 0,
  eyeY = 0,
  blink = false,
  className = "",
}: {
  shape?: BotShape;
  color?: "grey" | "orange";
  rotate?: number;
  selected?: boolean;
  eyeX?: number;
  eyeY?: number;
  blink?: boolean;
  className?: string;
}) {
  const id = useId().replace(/:/g, "");
  const palette =
    color === "orange"
      ? { hi: "#FFB25A", mid: "#FF8A00", lo: "#FF6308" }
      : { hi: "#EEEDEB", mid: "#D6D5D2", lo: "#C2C1BD" };
  const turn = selected ? -15 : rotate;

  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" className={className}>
      <defs>
        <radialGradient id={id} cx="30%" cy="26%" r="78%">
          <stop offset="0%" stopColor={palette.hi} />
          <stop offset="58%" stopColor={palette.mid} />
          <stop offset="100%" stopColor={palette.lo} />
        </radialGradient>
      </defs>
      {selected ? (
        <rect
          x="4"
          y="4"
          width="92"
          height="92"
          rx="30"
          fill="none"
          stroke="#FF8A00"
          strokeWidth="1.4"
          transform="rotate(-15 50 50)"
        />
      ) : null}
      <g transform={`rotate(${turn} 50 50)`} fill={`url(#${id})`} stroke={`url(#${id})`}>
        <Body shape={shape} />
      </g>
      <g className={blink ? "bot-eyes" : undefined} transform={`translate(${eyeX} ${eyeY})`}>
        <ellipse cx="42" cy="40" rx="3.1" ry="6.4" fill="#fff" />
        <ellipse cx="51" cy="40" rx="3.1" ry="6.4" fill="#fff" />
      </g>
    </svg>
  );
}
