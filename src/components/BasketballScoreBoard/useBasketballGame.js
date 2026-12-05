import { useReducer, useState } from "react";

// Team 0 and team 1 keep their colour even when they swap sides
export const TEAM_COLORS = ["#1e4fa3", "#b3261e"];

const REGULATION = 4; // four quarters, sides switch at halftime

const initialGame = () => ({
  present: {
    // scores[team][period]; teams keep their points when sides swap
    scores: [Array(REGULATION).fill(0), Array(REGULATION).fill(0)],
    period: 0, // 0..3 = Q1..Q4, 4+ = overtime
    left: 0, // which team is currently defending the LEFT basket side
    finished: false,
    last: null, // { team, pts } for the status line
  },
  past: [],
});

const sum = (row) => row.reduce((a, b) => a + b, 0);

const addPoints = (m, team, pts) => {
  if (m.finished) return m;
  const scores = m.scores.map((row) => [...row]);
  scores[team][m.period] += pts;
  return { ...m, scores, last: { team, pts } };
};

const endPeriod = (m) => {
  if (m.finished) return m;

  // Q1 -> Q2 -> Q3 -> Q4
  if (m.period < REGULATION - 1) {
    const period = m.period + 1;
    return {
      ...m,
      period,
      // halftime: the next period is Q3, so the teams change ends
      left: period === REGULATION / 2 ? 1 - m.left : m.left,
      last: null,
    };
  }

  // End of Q4 or an overtime period
  const t0 = sum(m.scores[0]);
  const t1 = sum(m.scores[1]);
  if (t0 !== t1) return { ...m, finished: true, last: null };

  // Tied: add an overtime period
  return {
    ...m,
    scores: m.scores.map((row) => [...row, 0]),
    period: m.period + 1,
    last: null,
  };
};

const reducer = (state, action) => {
  switch (action.type) {
    case "POINTS": {
      const next = addPoints(state.present, action.team, action.pts);
      if (next === state.present) return state;
      return { present: next, past: [...state.past, state.present] };
    }
    case "END_PERIOD": {
      const next = endPeriod(state.present);
      if (next === state.present) return state;
      return { present: next, past: [...state.past, state.present] };
    }
    case "UNDO":
      if (!state.past.length) return state;
      return {
        present: state.past[state.past.length - 1],
        past: state.past.slice(0, -1),
      };
    case "RESET":
      return initialGame();
    default:
      return state;
  }
};

export default function useBasketballGame() {
  const [{ present: m, past }, dispatch] = useReducer(reducer, null, initialGame);
  const [names, setNames] = useState(["", ""]);

  const displayName = (team) => names[team].trim() || `Team ${team + 1}`;

  const setName = (team, value) =>
    setNames((prev) => prev.map((n, i) => (i === team ? value : n)));

  const periodLabel = (i) =>
    i < REGULATION ? `Q${i + 1}` : `OT${i - REGULATION + 1}`;

  const totals = [sum(m.scores[0]), sum(m.scores[1])];

  // side = "left" | "right"; pts = 1 | 2 | 3
  const addPointsOnSide = (side, pts) => {
    const team = side === "left" ? m.left : 1 - m.left;
    dispatch({ type: "POINTS", team, pts });
  };

  return {
    names,
    setName,
    displayName,
    scores: m.scores,
    period: m.period,
    periodLabel,
    totals,
    left: m.left,
    right: 1 - m.left,
    finished: m.finished,
    winner: m.finished ? (totals[0] > totals[1] ? 0 : 1) : null,
    isTied: totals[0] === totals[1],
    inLastRegulationOrOT: m.period >= REGULATION - 1,
    isHalftimeNext: m.period === REGULATION / 2 - 1,
    last: m.last,
    canUndo: past.length > 0,
    addPointsOnSide,
    endPeriod: () => dispatch({ type: "END_PERIOD" }),
    undo: () => dispatch({ type: "UNDO" }),
    reset: () => {
      dispatch({ type: "RESET" });
      setNames(["", ""]);
    },
  };
}