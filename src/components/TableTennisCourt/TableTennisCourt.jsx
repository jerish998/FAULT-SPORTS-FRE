import React from "react";
import "./TableTennisCourt.css";
import TableTennisScoreBoard from "../TableTennisScoreBoard/TableTennisScoreBoard";
import useTableTennisMatch, {
  PLAYER_COLORS,
} from "../TableTennisScoreBoard/useTableTennisMatch";

const TableTennisCourt = () => {
  const match = useTableTennisMatch();
  const {
    displayName,
    bestOf,
    scores,
    game,
    left,
    right,
    gamesWon,
    matchWinner,
    server,
    started,
    last,
    addPointOnSide,
  } = match;

  const over = matchWinner !== null;

  const sides = [
    { side: "left", player: left },
    { side: "right", player: right },
  ];

  let status = "Tap a side of the table to add a point for that player.";
  if (over) {
    status = `Match over. ${displayName(matchWinner)} wins ${
      gamesWon[matchWinner]
    } games to ${gamesWon[1 - matchWinner]}.`;
  } else if (last) {
    status = `Point for ${displayName(last.player)}`;
  }

  const tableStatus = over ? "Finished" : started ? "In play" : "Ready";

  return (
    <div className="table-tennis-page">
      {/* Header */}
      <div className="table-tennis-header">
        <span className="table-tennis-badge">Table Tennis</span>

        <h1>Table Tennis Court</h1>

        <p>Tap a side of the table to score a point</p>
      </div>

      {/* Live strip: always shows the player on the left first */}
      <div className="tt-strip">
        {sides.map(({ side, player }) => (
          <div
            key={side}
            className={`tt-player tt-player-${side}`}
            style={{ "--player": PLAYER_COLORS[player] }}
          >
            <span>{displayName(player)}</span>
            <strong>{scores[player][game]}</strong>
          </div>
        ))}
        <div className="tt-center">
          <span>{over ? "Final" : `Game ${game + 1}`}</span>
          <small>
            Games {gamesWon[left]} – {gamesWon[right]}
          </small>
        </div>
      </div>

      {/* Table */}
      <div className="table-wrapper">
        <div className="table-tennis-table">
          {/* Outer table border */}
          <div className="table-border" />

          {/* Center line */}
          <div className="table-center-line" />

          {/* Net */}
          <div className="table-net">
            <span>NET</span>
          </div>

          {/* Net posts */}
          <div className="table-net-post left-net-post" />
          <div className="table-net-post right-net-post" />

          {/* Clickable halves: a tap adds a point for the player on that side */}
          {sides.map(({ side, player }) => (
            <button
              key={side}
              type="button"
              className={`table-area table-side-${side}`}
              style={{ "--player": PLAYER_COLORS[player] }}
              disabled={over}
              aria-label={`Add a point for ${displayName(player)}`}
              onClick={() => addPointOnSide(side)}
            >
              <span className="table-label">
                <span className="table-name">{displayName(player)}</span>
                <span className="table-score">{scores[player][game]}</span>
                <span className="table-serve">
                  {server === player ? "● Serving" : ""}
                </span>
                <span className="table-hint">
                  {over ? "Match over" : "Tap to add a point"}
                </span>
              </span>
            </button>
          ))}

          {/* Singles center marks */}
          <div className="center-mark top-mark" />
          <div className="center-mark bottom-mark" />
        </div>
      </div>

      {/* Status */}
      <div className="table-info" aria-live="polite">
        <p>{status}</p>
      </div>

      {/* Game Information */}
      <div className="game-info">
        <div>
          <span>Game Type</span>
          <strong>Singles</strong>
        </div>

        <div>
          <span>Format</span>
          <strong>Best of {bestOf}</strong>
        </div>

        <div>
          <span>Status</span>
          <strong className={over ? "" : "available"}>{tableStatus}</strong>
        </div>
      </div>

      {/* ==================================================
          SCORE TABLE
      ================================================== */}

      <div className="score-section">
        <TableTennisScoreBoard match={match} />
      </div>
    </div>
  );
};

export default TableTennisCourt;