import React from "react";
import "./MatchScoreBoard.css";

// Presentational only: all state comes from useBadmintonMatch via props
const MatchScoreBoard = ({ match }) => {
  const {
    names,
    setName,
    displayName,
    scores,
    winners,
    game,
    left,
    GAMES,
    gamesWon,
    matchWinner,
    canUndo,
    undo,
    reset,
  } = match;

  return (
    <section className="ms">
      <div className="ms-names">
        {[0, 1].map((p) => (
          <label key={p} className="ms-name-field">
            <span>{p === 0 ? "Player / Team 1" : "Player / Team 2"}</span>
            <input
              type="text"
              value={names[p]}
              placeholder={`Player ${p + 1}`}
              maxLength={40}
              onChange={(e) => setName(p, e.target.value)}
            />
          </label>
        ))}
      </div>

      <div className="ms-table-wrap">
        <table className="ms-table">
          <thead>
            <tr>
              <th scope="col">Team</th>
              {Array.from({ length: GAMES }, (_, g) => (
                <th
                  key={g}
                  scope="col"
                  className={g === game && matchWinner === null ? "ms-current" : ""}
                >
                  Game {g + 1}
                </th>
              ))}
              <th scope="col">Games won</th>
            </tr>
          </thead>
          <tbody>
            {[0, 1].map((p) => (
              <tr key={p} className={matchWinner === p ? "ms-winner" : ""}>
                <th scope="row">
                  {displayName(p)}
                  <small className="ms-side">
                    {matchWinner === p
                      ? "Winner"
                      : p === left
                      ? "Left side"
                      : "Right side"}
                  </small>
                </th>
                {Array.from({ length: GAMES }, (_, g) => {
                  const started = g <= game;
                  const classes = [
                    winners[g] === p ? "ms-game-won" : "",
                    g === game && matchWinner === null ? "ms-current" : "",
                  ].join(" ");
                  return (
                    <td key={g} className={classes}>
                      {started ? scores[p][g] : "–"}
                    </td>
                  );
                })}
                <td className="ms-total">{gamesWon[p]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="ms-actions">
        <button type="button" onClick={undo} disabled={!canUndo}>
          Undo last point
        </button>
        <button type="button" onClick={reset}>
          Reset match
        </button>
      </div>
    </section>
  );
};

export default MatchScoreBoard;