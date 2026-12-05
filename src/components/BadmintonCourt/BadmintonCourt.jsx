import React from "react";
import "./BadmintonCourt.css";
import MatchScoreBoard from "../MatchScoreBoard/MatchScoreBoard";
import useBadmintonMatch from "../MatchScoreBoard/useBadmintonMatch";

const BadmintonCourt = () => {
  const match = useBadmintonMatch();
  const { displayName, scores, game, left, right, matchWinner, addPointOnSide } =
    match;

  const over = matchWinner !== null;

  const sides = [
    { key: "left", player: left },
    { key: "right", player: right },
  ];

  return (
    <div className="badminton-page">
      <div className="court-header">
        <h1>Badminton Court</h1>
      </div>

      <div className="court-wrapper">
        <div className="court">
          {/* Outer court */}
          <div className="court-lines"></div>

          {/* Singles sidelines */}
          <div className="singles-line left-single-line"></div>
          <div className="singles-line right-single-line"></div>

          {/* Short service lines */}
          <div className="short-service-line left-short-service"></div>
          <div className="short-service-line right-short-service"></div>

          {/* Middle / service dividing lines */}
          <div className="middle-line left-middle-line"></div>
          <div className="middle-line right-middle-line"></div>

          {/* Clickable halves: a tap adds a point for whoever is on that side */}
          {sides.map(({ key, player }) => (
            <button
              key={key}
              type="button"
              className={`court-area ${key}-area`}
              disabled={over}
              aria-label={`Add point for ${displayName(player)}`}
              onClick={() => addPointOnSide(key)}
            >
              <span className="court-label">
                <strong>{displayName(player)}</strong>
                <span className="court-score">{scores[player][game]}</span>
              </span>
            </button>
          ))}

          {/* Net */}
          <div className="net"></div>

          {/* Net posts */}
          <div className="net-post left-post"></div>
          <div className="net-post right-post"></div>
        </div>
      </div>

      <div className="court-info">
        {over ? (
          <p>
            Match over. <strong>{displayName(matchWinner)}</strong> wins.
          </p>
        ) : (
          <p>
            Game {game + 1}. Tap a side of the court to add a point for that
            player.
          </p>
        )}
      </div>

      <div className="score-section">
        <MatchScoreBoard match={match} />
      </div>
    </div>
  );
};

export default BadmintonCourt;