import React from "react";
import "./BasketballScoreBoard.css";
import { TEAM_COLORS } from "./useBasketballGame";

// Presentational only: all state comes from useBasketballGame via props
const BasketballScoreBoard = ({ game }) => {
  const {
    names,
    setName,
    displayName,
    scores,
    period,
    periodLabel,
    totals,
    left,
    finished,
    winner,
    isTied,
    inLastRegulationOrOT,
    isHalftimeNext,
    canUndo,
    endPeriod,
    undo,
    reset,
  } = game;

  let endLabel = `End ${periodLabel(period)}`;
  if (isHalftimeNext) endLabel = `End ${periodLabel(period)} and switch sides`;
  if (inLastRegulationOrOT) endLabel = isTied ? "Tied: start overtime" : "End game";

  return (
    <section className="bbs">
      <div className="bbs-names">
        {[0, 1].map((t) => (
          <label key={t} className="bbs-name-field">
            <span>
              <i className="bbs-dot" style={{ background: TEAM_COLORS[t] }} />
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

      <div className="bbs-table-wrap">
        <table className="bbs-table">
          <thead>
            <tr>
              <th scope="col">Team</th>
              {scores[0].map((_, p) => (
                <th
                  key={p}
                  scope="col"
                  className={p === period && !finished ? "bbs-current" : ""}
                >
                  {periodLabel(p)}
                </th>
              ))}
              <th scope="col">Total</th>
            </tr>
          </thead>
          <tbody>
            {[0, 1].map((t) => (
              <tr key={t} className={winner === t ? "bbs-winner" : ""}>
                <th scope="row">
                  <i className="bbs-dot" style={{ background: TEAM_COLORS[t] }} />
                  {displayName(t)}
                  <small className="bbs-side">
                    {winner === t
                      ? "Winner"
                      : finished
                      ? ""
                      : t === left
                      ? "Left side"
                      : "Right side"}
                  </small>
                </th>
                {scores[t].map((pts, p) => (
                  <td
                    key={p}
                    className={p === period && !finished ? "bbs-current" : ""}
                  >
                    {p <= period ? pts : "–"}
                  </td>
                ))}
                <td className="bbs-total">{totals[t]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="bbs-actions">
        <button type="button" onClick={endPeriod} disabled={finished}>
          {endLabel}
        </button>
        <button type="button" onClick={undo} disabled={!canUndo}>
          Undo last action
        </button>
        <button type="button" onClick={reset}>
          Reset game
        </button>
      </div>
    </section>
  );
};

export default BasketballScoreBoard;