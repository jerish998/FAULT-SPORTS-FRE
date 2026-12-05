import React from "react";
import "./FootballScoreBoard.css";
import { TEAM_COLORS, PERIOD_LABELS } from "./useFootballMatch";

// Presentational only: all state comes from useFootballMatch via props
const FootballScoreBoard = ({ match }) => {
  const {
    names,
    setName,
    displayName,
    scores,
    period,
    totals,
    left,
    finished,
    isDraw,
    winner,
    canUndo,
    endPeriod,
    undo,
    reset,
  } = match;

  const endLabel =
    period === 0 ? "End 1st half and switch sides" : "End match (full time)";

  return (
    <section className="fbs">
      <div className="fbs-names">
        {[0, 1].map((t) => (
          <label key={t} className="fbs-name-field">
            <span>
              <i className="fbs-dot" style={{ background: TEAM_COLORS[t] }} />
              Team {t + 1} name
            </span>
            <input
              type="text"
              value={names[t]}
              placeholder={`Team ${t + 1}`}
              maxLength={40}
              onChange={(e) => setName(t, e.target.value)}
            />
          </label>
        ))}
      </div>

      <div className="fbs-table-wrap">
        <table className="fbs-table">
          <thead>
            <tr>
              <th scope="col">Team</th>
              {PERIOD_LABELS.map((label, p) => (
                <th
                  key={label}
                  scope="col"
                  className={p === period && !finished ? "fbs-current" : ""}
                >
                  {label}
                </th>
              ))}
              <th scope="col">Total goals</th>
            </tr>
          </thead>
          <tbody>
            {[0, 1].map((t) => (
              <tr key={t} className={winner === t ? "fbs-winner" : ""}>
                <th scope="row">
                  <i className="fbs-dot" style={{ background: TEAM_COLORS[t] }} />
                  {displayName(t)}
                  <small className="fbs-side">
                    {winner === t
                      ? "Winner"
                      : isDraw
                      ? "Draw"
                      : finished
                      ? ""
                      : t === left
                      ? "Left side"
                      : "Right side"}
                  </small>
                </th>
                {PERIOD_LABELS.map((label, p) => (
                  <td
                    key={label}
                    className={p === period && !finished ? "fbs-current" : ""}
                  >
                    {p <= period ? scores[t][p] : "–"}
                  </td>
                ))}
                <td className="fbs-total">{totals[t]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="fbs-actions">
        <button type="button" onClick={endPeriod} disabled={finished}>
          {endLabel}
        </button>
        <button type="button" onClick={undo} disabled={!canUndo}>
          Undo last action
        </button>
        <button type="button" onClick={reset}>
          Reset match
        </button>
      </div>
    </section>
  );
};

export default FootballScoreBoard;