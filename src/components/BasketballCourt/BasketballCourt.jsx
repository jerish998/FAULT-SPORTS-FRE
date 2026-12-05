import React from "react";
import "./BasketballCourt.css";
import BasketballScoreBoard from "../BasketballScoreBoard/BasketballScoreBoard";
import useBasketballGame, {
  TEAM_COLORS,
} from "../BasketballScoreBoard/useBasketballGame";

/*
  Court geometry (SVG units, 1 foot = 10 units)
  - viewBox 1000 x 560, playing surface x 30..970, y 30..530
  - the left half is drawn once and mirrored for the right half
*/
const MIRROR = "translate(1000 0) scale(-1 1)";
const short = (s) => (s.length > 14 ? `${s.slice(0, 13)}…` : s);

/* ---------- Painted lines for one half (left coordinates) ---------- */
const HalfLines = ({ paint, mirror }) => (
  <g
    transform={mirror ? MIRROR : undefined}
    fill="none"
    stroke="#fff"
    strokeWidth="3"
    strokeLinecap="round"
  >
    {/* Painted lane in the colour of the team defending this side */}
    <rect
      className="bb-paint"
      x="30"
      y="200"
      width="190"
      height="160"
      style={{ fill: paint }}
      fillOpacity="0.92"
    />

    {/* Lane hash marks */}
    {[100, 130, 160, 190].map((x) => (
      <g key={x}>
        <line x1={x} y1="200" x2={x} y2="189" />
        <line x1={x} y1="360" x2={x} y2="371" />
      </g>
    ))}

    {/* Three-point line */}
    <path d="M30 60 H172 A237.5 237.5 0 0 1 172 500 H30" />

    {/* Free-throw circle: solid outside the lane, dashed inside */}
    <path d="M220 220 A60 60 0 0 1 220 340" />
    <path d="M220 220 A60 60 0 0 0 220 340" strokeDasharray="10 9" />

    {/* Restricted area */}
    <path d="M70 240 H82.5 A40 40 0 0 1 82.5 320 H70" />

    {/* Backboard, rim and bracket */}
    <line x1="70" y1="250" x2="70" y2="310" strokeWidth="6" />
    <line x1="70" y1="280" x2="73.5" y2="280" stroke="#ff7a1a" />
    <circle cx="82.5" cy="280" r="9" stroke="#ff7a1a" strokeWidth="3.5" />
  </g>
);

/* ---------- One tappable zone ---------- */
const Zone = ({ pts, label, onScore, disabled, children }) => (
  <g
    className={`bb-zone${disabled ? " is-disabled" : ""}`}
    role="button"
    tabIndex={disabled ? -1 : 0}
    aria-label={label}
    aria-disabled={disabled}
    onClick={disabled ? undefined : () => onScore(pts)}
    onKeyDown={
      disabled
        ? undefined
        : (e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              onScore(pts);
            }
          }
    }
  >
    {children}
  </g>
);

/* ---------- Scoring zones + labels for one half ---------- */
const Pill = ({ x, y, w = 88, text }) => (
  <g className="bb-pill" transform={`translate(${x} ${y})`}>
    <rect x={-w / 2} y="-24" width={w} height="48" rx="24" />
    <text textAnchor="middle" dominantBaseline="central">
      {text}
    </text>
  </g>
);

const HalfZones = ({ side, name, color, disabled, onScore }) => {
  const mirror = side === "right";
  const mx = (x) => (mirror ? 1000 - x : x);
  const act = (pts) => onScore(side, pts);

  return (
    <>
      {/* Hit areas (mirrored for the right half). Later zones sit on top. */}
      <g transform={mirror ? MIRROR : undefined}>
        <Zone
          pts={3}
          disabled={disabled}
          onScore={act}
          label={`Add 3 points for ${name}`}
        >
          <rect className="bb-hit" x="30" y="30" width="470" height="500" />
        </Zone>

        <Zone
          pts={2}
          disabled={disabled}
          onScore={act}
          label={`Add 2 points for ${name}`}
        >
          <path
            className="bb-hit"
            d="M30 60 H172 A237.5 237.5 0 0 1 172 500 H30 Z"
          />
        </Zone>

        <Zone
          pts={1}
          disabled={disabled}
          onScore={act}
          label={`Add 1 free throw point for ${name}`}
        >
          <circle className="bb-hit bb-hit-ft" cx="220" cy="280" r="32" />
        </Zone>
      </g>

      {/* Labels (not mirrored, so the text reads correctly) */}
      <text
        className="bb-court-name"
        x={mx(385)}
        y="84"
        textAnchor="middle"
        style={{ stroke: color }}
      >
        {short(name)}
      </text>
      <Pill x={mx(390)} y={280} text="+3" />
      <Pill x={mx(175)} y={140} text="+2" />
      <Pill x={mx(220)} y={280} w={64} text="+1" />
    </>
  );
};

/* ---------- Page ---------- */
const BasketballCourt = () => {
  const game = useBasketballGame();
  const {
    displayName,
    totals,
    left,
    right,
    period,
    periodLabel,
    finished,
    winner,
    last,
    addPointsOnSide,
  } = game;

  const sides = [
    { side: "left", team: left },
    { side: "right", team: right },
  ];

  let status = "Tap the court to add points for the team on that side.";
  if (finished) {
    status = `Game over. ${displayName(winner)} wins ${totals[winner]} to ${
      totals[1 - winner]
    }.`;
  } else if (last) {
    status = `+${last.pts} for ${displayName(last.team)}`;
  }

  return (
    <div className="basketball-wrapper">
      <h2>Basketball Court</h2>

      {/* Live strip: always shows the team on the left first */}
      <div className="bb-strip">
        {sides.map(({ side, team }) => (
          <div
            key={side}
            className={`bb-team bb-team-${side}`}
            style={{ "--team": TEAM_COLORS[team] }}
          >
            <span>{displayName(team)}</span>
            <strong>{totals[team]}</strong>
          </div>
        ))}
        <div className="bb-period">
          {finished ? "Final" : periodLabel(period)}
        </div>
      </div>

      <svg
        className="bb-court"
        viewBox="0 0 1000 560"
        role="group"
        aria-label="Basketball court. Tap a zone to score."
      >
        <defs>
          <pattern
            id="bb-planks"
            width="60"
            height="14"
            patternUnits="userSpaceOnUse"
          >
            <rect width="60" height="14" fill="#d8a066" />
            <rect y="13" width="60" height="1" fill="rgba(90,50,10,0.22)" />
          </pattern>
          <radialGradient id="bb-light" cx="50%" cy="50%" r="70%">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0.18" />
            <stop offset="1" stopColor="#3b1d00" stopOpacity="0.28" />
          </radialGradient>
        </defs>

        {/* Floor */}
        <rect width="1000" height="560" fill="#b9814a" />
        <rect x="30" y="30" width="940" height="500" fill="url(#bb-planks)" />
        <rect x="30" y="30" width="940" height="500" fill="url(#bb-light)" />

        {/* Each half is painted in the colour of the team on that side */}
        <HalfLines paint={TEAM_COLORS[left]} />
        <HalfLines paint={TEAM_COLORS[right]} mirror />

        {/* Centre court and boundary */}
        <g fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round">
          <line x1="500" y1="30" x2="500" y2="530" />
          <circle cx="500" cy="280" r="60" />
          <circle cx="500" cy="280" r="20" />
          <rect x="30" y="30" width="940" height="500" strokeWidth="5" />
        </g>

        {/* Scoring zones */}
        {sides.map(({ side, team }) => (
          <HalfZones
            key={side}
            side={side}
            name={displayName(team)}
            color={TEAM_COLORS[team]}
            disabled={finished}
            onScore={addPointsOnSide}
          />
        ))}
      </svg>

      <p className="bb-hint" aria-live="polite">
        {status}
      </p>
      <p className="bb-legend">
        Outside the arc: +3. Inside the arc: +2. Free-throw line: +1.
      </p>

      <div className="score-section">
        <BasketballScoreBoard game={game} />
      </div>
    </div>
  );
};

export default BasketballCourt;