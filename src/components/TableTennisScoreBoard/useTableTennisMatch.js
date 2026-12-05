import { useReducer, useState } from "react";

// Player 0 and player 1 keep their colour even when they swap sides
export const PLAYER_COLORS = ["#c2410c", "#7e22ce"];

export const BEST_OF_OPTIONS = [3, 5, 7];

const MAX_GAMES = 7;

const initialMatch = () => ({
  present: {
    // scores[player][game]; players keep their points when sides swap
    scores: [Array(MAX_GAMES).fill(0), Array(MAX_GAMES).fill(0)],
    winners: Array(MAX_GAMES).fill(null), // winner (0 or 1) of each game
    game: 0, // index of the game being played
    left: 0, // which player is currently on the LEFT side of the table
    midSwapped: false, // deciding game: players change ends at 5 points
    last: null, // { player } for the status line
  },
  past: [],
});

// Table tennis rule: first to 11 and ahead by 2 (no cap, play on at 10-10)
const isGameWon = (mine, theirs) => mine >= 11 && mine - theirs >= 2;

const countWins = (winners, player) =>
  winners.filter((w) => w === player).length;

const getMatchWinner = (m, bestOf) => {
  const need = (bestOf + 1) / 2;
  if (countWins(m.winners, 0) === need) return 0;
  if (countWins(m.winners, 1) === need) return 1;
  return null;
};

const applyPoint = (m, player, bestOf) => {
  if (getMatchWinner(m, bestOf) !== null) return m; // match is over

  const need = (bestOf + 1) / 2;
  const scores = m.scores.map((row) => [...row]);
  const winners = [...m.winners];
  scores[player][m.game] += 1;

  const mine = scores[player][m.game];
  const theirs = scores[1 - player][m.game];
  const next = { ...m, scores, winners, last: { player } };

  if (isGameWon(mine, theirs)) {
    winners[m.game] = player;
    if (countWins(winners, player) < need) {
      next.game = m.game + 1; // start the next game...
      next.left = 1 - m.left; // ...and switch sides
      next.midSwapped = false;
      next.last = null;
    }
  } else if (m.game === bestOf - 1 && !m.midSwapped && mine === 5) {
    // deciding game: players change ends when the first player reaches 5
    next.left = 1 - m.left;
    next.midSwapped = true;
  }
  return next;
};

// Who serves: 2 points each, then one point each from 10-10.
// Player 0 serves first in game 1; the first server alternates every game.
const serverFor = (game, a, b) => {
  const first = game % 2 === 0 ? 0 : 1;
  const total = a + b;
  const swaps = Math.min(a, b) >= 10 ? 10 + (total - 20) : Math.floor(total / 2);
  return swaps % 2 === 0 ? first : 1 - first;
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

export default function useTableTennisMatch() {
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

  const matchWinner = getMatchWinner(m, bestOf);

  // side = "left" | "right" -> the point goes to whoever is standing there now
  const addPointOnSide = (side) => {
    const player = side === "left" ? m.left : 1 - m.left;
    dispatch({ type: "POINT", player, bestOf });
  };

  return {
    names,
    setName,
    displayName,
    bestOf,
    setBestOf,
    canChangeBestOf: !started,
    scores: m.scores,
    winners: m.winners,
    game: m.game,
    left: m.left,
    right: 1 - m.left,
    gamesWon: [countWins(m.winners, 0), countWins(m.winners, 1)],
    matchWinner,
    server:
      matchWinner === null
        ? serverFor(m.game, m.scores[0][m.game], m.scores[1][m.game])
        : null,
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