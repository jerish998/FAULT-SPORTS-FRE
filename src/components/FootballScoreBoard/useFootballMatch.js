import { useReducer, useState } from "react";

// Team 0 and team 1 keep their colour even when they swap sides
export const TEAM_COLORS = ["#1e4fa3", "#b3261e"];

export const PERIOD_LABELS = ["1st half", "2nd half"];

const initialMatch = () => ({
  present: {
    // scores[team][half]; teams keep their goals when sides swap
    scores: [
      [0, 0],
      [0, 0],
    ],
    period: 0, // 0 = 1st half, 1 = 2nd half
    left: 0, // which team is currently on the LEFT side of the pitch
    finished: false,
    last: null, // { team } for the status line
  },
  past: [],
});

const sum = (row) => row.reduce((a, b) => a + b, 0);

const addGoal = (m, team) => {
  if (m.finished) return m;
  const scores = m.scores.map((row) => [...row]);
  scores[team][m.period] += 1;
  return { ...m, scores, last: { team } };
};

const endPeriod = (m) => {
  if (m.finished) return m;

  // End of the 1st half: start the 2nd half and switch sides
  if (m.period === 0) {
    return { ...m, period: 1, left: 1 - m.left, last: null };
  }

  // End of the 2nd half: full time
  return { ...m, finished: true, last: null };
};

const reducer = (state, action) => {
  switch (action.type) {
    case "GOAL": {
      const next = addGoal(state.present, action.team);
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
      return initialMatch();
    default:
      return state;
  }
};

export default function useFootballMatch() {
  const [{ present: m, past }, dispatch] = useReducer(reducer, null, initialMatch);
  const [names, setNames] = useState(["", ""]);

  const displayName = (team) => names[team].trim() || `Team ${team + 1}`;

  const setName = (team, value) =>
    setNames((prev) => prev.map((n, i) => (i === team ? value : n)));

  const totals = [sum(m.scores[0]), sum(m.scores[1])];

  // side = "left" | "right" -> the goal goes to whichever team is on that side
  const addGoalOnSide = (side) => {
    const team = side === "left" ? m.left : 1 - m.left;
    dispatch({ type: "GOAL", team });
  };

  const isDraw = m.finished && totals[0] === totals[1];

  return {
    names,
    setName,
    displayName,
    scores: m.scores,
    period: m.period,
    periodLabel: PERIOD_LABELS[m.period],
    totals,
    left: m.left,
    right: 1 - m.left,
    finished: m.finished,
    isDraw,
    winner: m.finished && !isDraw ? (totals[0] > totals[1] ? 0 : 1) : null,
    last: m.last,
    canUndo: past.length > 0,
    addGoalOnSide,
    endPeriod: () => dispatch({ type: "END_PERIOD" }),
    undo: () => dispatch({ type: "UNDO" }),
    reset: () => {
      dispatch({ type: "RESET" });
      setNames(["", ""]);
    },
  };
}