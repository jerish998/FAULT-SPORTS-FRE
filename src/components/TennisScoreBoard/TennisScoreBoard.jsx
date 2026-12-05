import React from "react";
import "./TennisScoreBoard.css";
import { PLAYER_COLORS, BEST_OF_OPTIONS } from "./useTennisMatch";

// Presentational only: all state comes from useTennisMatch via props
const TennisScoreBoard = ({ match }) => {
  const {
    names,
    setName,
    displayName,
    bestOf,
    setBestOf,
    canChangeBestOf,
    sets,
    setsWon,
    games,
    pointsDisplay,
    left,
    server,
    finished,
    winner,
    canUndo,
    undo,
    reset,
  } = match;

  const currentSet = sets.length; // index of the set being played

  const sideNote = (p) => {
    if (winner === p) return "Winner";
    if (finished) return "";
    const side = p === left ? "Left end" : "Right end";
    return server === p ? `${side}, serving` : side;
  };

  return (
    <section className="tns">
      <div className="tns-names">
        {[0, 1].map((p) => (
          <label key={p} className="tns-field">
            <span>
              <i className="tns-dot" style={{ background: PLAYER_COLORS[p] }} />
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

      <label className="tns-field tns-format">
        <span>Match format</span>
        <select
          value={bestOf}
          disabled={!canChangeBestOf}
          onChange={(e) => setBestOf(Number(e.target.value))}
        >
          {BEST_OF_OPTIONS.map((n) => (
            <option key={n} value={n}>
              Best of {n} sets
            </option>
          ))}
        </select>
        {!canChangeBestOf && (
          <small>Reset or undo to the start to change the format.</small>
        )}
      </label>

      <div className="tns-table-wrap">
        <table className="tns-table">
          <thead>
            <tr>
              <th scope="col">Player</th>
              {Array.from({ length: bestOf }, (_, s) => (
                <th
                  key={s}
                  scope="col"
                  className={s === currentSet && !finished ? "tns-current" : ""}
                >
                  Set {s + 1}
                </th>
              ))}
              <th scope="col">Sets</th>
              <th scope="col">Game</th>
            </tr>
          </thead>
          <tbody>
            {[0, 1].map((p) => (
              <tr key={p} className={winner === p ? "tns-winner" : ""}>
                <th scope="row">
                  <i className="tns-dot" style={{ background: PLAYER_COLORS[p] }} />
                  {displayName(p)}
                  <small className="tns-side">{sideNote(p)}</small>
                </th>

                {Array.from({ length: bestOf }, (_, s) => {
                  const done = s < currentSet;
                  const live = s === currentSet && !finished;
                  const classes = [
                    live ? "tns-current" : "",
                    done && sets[s][p] > sets[s][1 - p] ? "tns-set-won" : "",
                  ].join(" ");
                  return (
                    <td key={s} className={classes}>
                      {done ? sets[s][p] : live ? games[p] : "–"}
                    </td>
                  );
                })}

                <td className="tns-total">{setsWon[p]}</td>
                <td className="tns-points">{finished ? "–" : pointsDisplay[p]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="tns-actions">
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

export default TennisScoreBoard;