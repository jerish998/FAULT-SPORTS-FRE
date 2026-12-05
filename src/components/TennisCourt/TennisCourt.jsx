import React from "react";
import "./TennisCourt.css";
import TennisScoreBoard from "../TennisScoreBoard/TennisScoreBoard";
import useTennisMatch, {
  PLAYER_COLORS,
} from "../TennisScoreBoard/useTennisMatch";

const TennisCourt = () => {
  const match = useTennisMatch();
  const {
    displayName,
    setsWon,
    games,
    pointsDisplay,
    situation,
    sets,
    left,
    right,
    server,
    finished,
    winner,
    last,
    addPointOnSide,
  } = match;

  const sides = [
    { side: "left", player: left },
    { side: "right", player: right },
  ];

  let status = "Tap an end of the court to add a point for the player on that side.";
  if (finished) {
    status = `Match over. ${displayName(winner)} wins ${setsWon[winner]} sets to ${
      setsWon[1 - winner]
    }.`;
  } else if (last) {
    status = `Point for ${displayName(last.player)}`;
  }

  return (
    <div className="tennis-page">
      <div className="tennis-header">
        <span className="tennis-badge">Tennis</span>

        <h1>Tennis Court</h1>

        <p>Tap an end of the court to score a point</p>
      </div>

      {/* Live strip: always shows the player on the left first */}
      <div className="tn-strip">
        {sides.map(({ side, player }) => (
          <div
            key={side}
            className={`tn-player tn-player-${side}`}
            style={{ "--player": PLAYER_COLORS[player] }}
          >
            <span>{displayName(player)}</span>
            <strong>{finished ? "–" : pointsDisplay[player]}</strong>
          </div>
        ))}
        <div className="tn-center">
          <span>{finished ? "Final" : `Set ${sets.length + 1}`}</span>
          {!finished && (
            <small>
              Games {games[left]} – {games[right]}
            </small>
          )}
          <small>
            Sets {setsWon[left]} – {setsWon[right]}
          </small>
          {situation && <em>{situation}</em>}
        </div>
      </div>

      <div className="tennis-court-wrapper">
        <div className="tennis-court">
          {/* Court boundary (doubles lines) */}
          <div className="court-boundary" />

          {/* Singles sidelines */}
          <div className="singles-top" />
          <div className="singles-bottom" />

          {/* Service lines */}
          <div className="service-line-left" />
          <div className="service-line-right" />

          {/* Center service line */}
          <div className="service-center-line" />

          {/* Net */}
          <div className="tennis-net">
            <span>NET</span>
          </div>

          {/* Net posts */}
          <div className="tennis-post tennis-post-top" />
          <div className="tennis-post tennis-post-bottom" />

          {/* Clickable ends: a tap adds a point for the player on that side */}
          {sides.map(({ side, player }) => (
            <button
              key={side}
              type="button"
              className={`tennis-area tennis-side-${side}`}
              style={{ "--player": PLAYER_COLORS[player] }}
              disabled={finished}
              aria-label={`Add a point for ${displayName(player)}`}
              onClick={() => addPointOnSide(side)}
            >
              <span className="tennis-label">
                <span className="tennis-name">{displayName(player)}</span>
                <span className="tennis-score">
                  {finished ? "–" : pointsDisplay[player]}
                </span>
                <span className="tennis-serve">
                  {server === player ? "● Serving" : ""}
                </span>
                <span className="tennis-hint">
                  {finished ? "Match over" : "Tap to add a point"}
                </span>
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="tennis-info" aria-live="polite">
        <p>{status}</p>
      </div>

      {/* ==================================================
          SCORE TABLE
      ================================================== */}

      <div className="score-section">
        <TennisScoreBoard match={match} />
      </div>
    </div>
  );
};

export default TennisCourt;