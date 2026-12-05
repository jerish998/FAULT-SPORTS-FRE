import React from "react";
import "./TableTennisScoreBoard.css";
import { PLAYER_COLORS, BEST_OF_OPTIONS } from "./useTableTennisMatch";

// Presentational only: all state comes from useTableTennisMatch via props
const TableTennisScoreBoard = ({ match }) => {
  const {
    names,
    setName,
    displayName,
    bestOf,
    setBestOf,
    canChangeBestOf,
    scores,
    winners,
    game,
    left,
    gamesWon,
    matchWinner,
    server,
    canUndo,
    undo,
    reset,
  } = match;

  const over = matchWinner !== null;

  const sideNote = (p) => {
    if (matchWinner === p) return "Winner";
    if (over) return "";
    const side = p === left ? "Left side" : "Right side";
    return server === p ? `${side}, serving` : side;
  };

  return (
    <section className="tts">
      <div className="tts-names">
        {[0, 1].map((p) => (
          <label key={p} className="tts-field">
            <span>
              <i className="tts-dot" style={{ background: PLAYER_COLORS[p] }} />
              {p === 0 ? "Player / Team 1" : "Player / Team 2"}
            </span>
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

      <label className="tts-field tts-format">
        <span>Match format</span>
        <select
          value={bestOf}
          disabled={!canChangeBestOf}
          onChange={(e) => setBestOf(Number(e.target.value))}
        >
          {BEST_OF_OPTIONS.map((n) => (
            <option key={n} value={n}>
              Best of {n} games
            </option>
          ))}
        </select>
        {!canChangeBestOf && (
          <small>Reset or undo to the start to change the format.</small>
        )}
      </label>

      <div className="tts-table-wrap">
        <table className="tts-table">
          <thead>
            <tr>
              <th scope="col">Player</th>
              {Array.from({ length: bestOf }, (_, g) => (
                <th
                  key={g}
                  scope="col"
                  className={g === game && !over ? "tts-current" : ""}
                >
                  Game {g + 1}
                </th>
              ))}
              <th scope="col">Games won</th>
            </tr>
          </thead>
          <tbody>
            {[0, 1].map((p) => (
              <tr key={p} className={matchWinner === p ? "tts-winner" : ""}>
                <th scope="row">
                  <i className="tts-dot" style={{ background: PLAYER_COLORS[p] }} />
                  {displayName(p)}
                  <small className="tts-side">{sideNote(p)}</small>
                </th>
                {Array.from({ length: bestOf }, (_, g) => {
                  const classes = [
                    winners[g] === p ? "tts-game-won" : "",
                    g === game && !over ? "tts-current" : "",
                  ].join(" ");
                  return (
                    <td key={g} className={classes}>
                      {g <= game ? scores[p][g] : "–"}
                    </td>
                  );
                })}
                <td className="tts-total">{gamesWon[p]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="tts-actions">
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

export default TableTennisScoreBoard;