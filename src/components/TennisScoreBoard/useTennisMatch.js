import { useReducer, useState } from "react";

// Player 0 and player 1 keep their colour even when they swap ends
export const PLAYER_COLORS = ["#1e4fa3", "#c2410c"];

export const BEST_OF_OPTIONS = [3, 5];

const initialMatch = () => ({
  present: {
    sets: [], // finished sets, e.g. [[6, 4], [3, 6]]
    setsWon: [0, 0],
    games: [0, 0], // games in the current set
    points: [0, 0], // raw points in the current game (0, 1, 2, 3, 4...)
    tiebreak: false, // true while a 6-6 tiebreak is being played
    gamesPlayed: 0, // total games so far (a tiebreak counts as one game)
    left: 0, // which player is currently on the LEFT end of the court
    finished: false,
    last: null, // { player } for the status line
  },
  past: [],
});

// 0, 15, 30, 40, Deuce, Ad. Tiebreak shows plain numbers.
export const displayPoints = ([a, b], tiebreak) => {
  if (tiebreak) return [String(a), String(b)];
  if (a >= 3 && b >= 3) {
    if (a === b) return ["40", "40"];
    return a > b ? ["Ad", "40"] : ["40", "Ad"];
  }
  const names = ["0", "15", "30", "40"];
  return [names[a], names[b]];
};

const applyPoint = (m, p, bestOf) => {
  if (m.finished) return m;

  const q = 1 - p;
  const need = (bestOf + 1) / 2;
  const points = [...m.points];
  points[p] += 1;

  const next = { ...m, points, last: { player: p } };

  // Has this point won the game (or the tiebreak)?
  const target = m.tiebreak ? 7 : 4;
  const gameWon = points[p] >= target && points[p] - points[q] >= 2;

  if (!gameWon) {
    // In a tiebreak players change ends after every 6 points
    if (m.tiebreak && (points[0] + points[1]) % 6 === 0) {
      next.left = 1 - m.left;
    }
    return next;
  }

  // Game won
  const games = [...m.games];
  games[p] += 1;
  next.games = games;
  next.points = [0, 0];
  next.tiebreak = false;
  next.gamesPlayed = m.gamesPlayed + 1;

  // Change ends after every odd game of a set (this also covers the
  // end of a set that finishes on an odd number of games)
  if ((games[0] + games[1]) % 2 === 1) {
    next.left = 1 - m.left;
  }

  const g = games[p];
  const o = games[q];

  // Set won: 6 games with a 2-game lead, or 7-5 / 7-6 after a tiebreak
  if (g >= 6 && (g - o >= 2 || g === 7)) {
    const setsWon = [...m.setsWon];
    setsWon[p] += 1;
    next.sets = [...m.sets, [games[0], games[1]]];
    next.setsWon = setsWon;
    next.games = [0, 0];
    if (setsWon[p] === need) next.finished = true;
  } else if (games[0] === 6 && games[1] === 6) {
    next.tiebreak = true;
  }

  return next;
};

// Who is serving right now
const serverNow = (m) => {
  // Player 0 serves the first game; the server alternates every game
  const first = m.gamesPlayed % 2 === 0 ? 0 : 1;
  if (!m.tiebreak) return first;
  // Tiebreak: 1 serve for the first server, then 2 each
  const n = m.points[0] + m.points[1];
  return Math.floor((n + 1) / 2) % 2 === 0 ? first : 1 - first;
};

const reducer = (state, action) => {
  switch (action.type) {
    case "POINT": {
      const next = applyPoint(state.present, action.player, action.bestOf);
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

export default function useTennisMatch() {
  const [{ present: m, past }, dispatch] = useReducer(reducer, null, initialMatch);
  const [names, setNames] = useState(["", ""]);
  const [bestOf, setBestOfState] = useState(3);

  const displayName = (player) => names[player].trim() || `Player ${player + 1}`;

  const setName = (player, value) =>
    setNames((prev) => prev.map((n, i) => (i === player ? value : n)));

  const started = past.length > 0;

  // The format can only change before the first point
  const setBestOf = (n) => {
    if (!started) setBestOfState(n);
  };

  // side = "left" | "right" -> the point goes to whoever is standing there now
  const addPointOnSide = (side) => {
    const player = side === "left" ? m.left : 1 - m.left;
    dispatch({ type: "POINT", player, bestOf });
  };

  const [a, b] = m.points;
  let situation = "";
  if (!m.finished) {
    if (m.tiebreak) situation = "Tiebreak";
    else if (a >= 3 && b >= 3) situation = a === b ? "Deuce" : "Advantage";
  }

  return {
    names,
    setName,
    displayName,
    bestOf,
    setBestOf,
    canChangeBestOf: !started,
    sets: m.sets,
    setsWon: m.setsWon,
    games: m.games,
    pointsDisplay: displayPoints(m.points, m.tiebreak),
    tiebreak: m.tiebreak,
    situation,
    left: m.left,
    right: 1 - m.left,
    server: m.finished ? null : serverNow(m),
    finished: m.finished,
    winner: m.finished ? (m.setsWon[0] > m.setsWon[1] ? 0 : 1) : null,
    started,
    last: m.last,
    canUndo: started,
    addPointOnSide,
    undo: () => dispatch({ type: "UNDO" }),
    reset: () => {
      dispatch({ type: "RESET" });
      setNames(["", ""]);
    },
  };
}