import React from "react";
import "./FootballCourt.css";
import FootballScoreBoard from "../FootballScoreBoard/FootballScoreBoard";
import useFootballMatch, {
  TEAM_COLORS,
} from "../FootballScoreBoard/useFootballMatch";

const FootballCourt = () => {
  const match = useFootballMatch();
  const {
    displayName,
    totals,
    left,
    right,
    periodLabel,
    finished,
    isDraw,
    winner,
    last,
    addGoalOnSide,
  } = match;

  const sides = [
    { side: "left", team: left },
    { side: "right", team: right },
  ];

  let status = "Tap a half of the pitch to score a goal for the team on that side.";
  if (finished) {
    status = isDraw
      ? `Full time: draw, ${totals[0]} to ${totals[1]}.`
      : `Full time: ${displayName(winner)} wins ${totals[winner]} to ${
          totals[1 - winner]
        }.`;
  } else if (last) {
    status = `Goal for ${displayName(last.team)}`;
  }

  return (
    <div className="football-page">
      {/* Header */}
      <div className="football-header">
        <div>
          <h2>Football Court</h2>
          <p>105m × 68m</p>
        </div>

        <div className="football-selected" aria-live="polite">
          {status}
        </div>
      </div>

      {/* Live strip: always shows the team on the left first */}
      <div className="fb-strip">
        {sides.map(({ side, team }) => (
          <div
            key={side}
            className={`fb-team fb-team-${side}`}
            style={{ "--team": TEAM_COLORS[team] }}
          >
            <span>{displayName(team)}</span>
            <strong>{totals[team]}</strong>
          </div>
        ))}
        <div className="fb-period">{finished ? "Full time" : periodLabel}</div>
      </div>

      {/* Field */}
      <div className="football-container">
        <div className="football-field">
          {/* =====================================
              CLICKABLE HALVES
              A tap scores a goal for the team on that side
          ====================================== */}

          {sides.map(({ side, team }) => (
            <button
              key={side}
              type="button"
              className={`football-half ${side}-half`}
              style={{ "--team": TEAM_COLORS[team] }}
              disabled={finished}
              aria-label={`Add a goal for ${displayName(team)}`}
              onClick={() => addGoalOnSide(side)}
            >
              <span className="half-label">
                <span className="half-name">{displayName(team)}</span>
                <span className="half-score">{totals[team]}</span>
                <span className="half-hint">
                  {finished ? "Full time" : "Tap to add a goal"}
                </span>
              </span>
            </button>
          ))}

          {/* =====================================
              FIELD MARKINGS
          ====================================== */}

          {/* Halfway Line */}
          <div className="halfway-line"></div>

          {/* Center Circle */}
          <div className="center-circle">
            <div className="center-spot"></div>
          </div>

          {/* Left Penalty Area */}
          <div className="penalty-area left-penalty">
            <div className="goal-area">
              <div className="penalty-spot"></div>
            </div>

            <div className="penalty-arc"></div>
          </div>

          {/* Right Penalty Area */}
          <div className="penalty-area right-penalty">
            <div className="goal-area">
              <div className="penalty-spot"></div>
            </div>

            <div className="penalty-arc"></div>
          </div>

          {/* =====================================
              GOALS
          ====================================== */}

          <div className="football-goal left-goal">
            <div className="goal-net"></div>
          </div>

          <div className="football-goal right-goal">
            <div className="goal-net"></div>
          </div>

          {/* =====================================
              CORNER ARCS
          ====================================== */}

          <div className="corner corner-tl"></div>
          <div className="corner corner-tr"></div>
          <div className="corner corner-bl"></div>
          <div className="corner corner-br"></div>

          {/* =====================================
              FIELD LABELS
          ====================================== */}

          <div className="field-label left-label">GOAL</div>

          <div className="field-label right-label">GOAL</div>

          {/* =====================================
              DIMENSIONS
          ====================================== */}

          <div className="field-length">
            <span>105 m</span>
          </div>

          <div className="field-width">
            <span>68 m</span>
          </div>
        </div>
      </div>

      {/* =====================================
          FIELD INFORMATION
      ====================================== */}

      <div className="football-info">
        <div className="football-info-card">
          <span>Field Length</span>
          <strong>105 m</strong>
        </div>

        <div className="football-info-card">
          <span>Field Width</span>
          <strong>68 m</strong>
        </div>

        <div className="football-info-card">
          <span>Penalty Area</span>
          <strong>16.5 m</strong>
        </div>

        <div className="football-info-card">
          <span>Goal</span>
          <strong>7.32 × 2.44 m</strong>
        </div>
      </div>

      {/* ==================================================
          SCORE TABLE
      ================================================== */}

      <div className="score-section">
        <FootballScoreBoard match={match} />
      </div>
    </div>
  );
};

export default FootballCourt;