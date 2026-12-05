import { useReducer, useState } from "react";

const GAMES = 3;

const initialMatch = () => ({
  present: {
    // scores[player][game]; players keep their score even when sides swap
    scores: [Array(GAMES).fill(0), Array(GAMES).fill(0)],
    winners: Array(GAMES).fill(null), // winner (0 or 1) of each game
    game: 0, // index of the game being played
    left: 0, // which player is currently on the LEFT side of the court
    midSwapped: false, // deciding game: sides change once at 11 points
  },
  past: [],
});

// Badminton rule: first to 21 and ahead by 2, hard cap at 30
const isGameWon = (mine, theirs) =>
  (mine >= 21 && mine - theirs >= 2) || mine === 30;

const countWins = (winners, player) =>
  winners.filter((w) => w === player).length;

const getMatchWinner = (m) =>
  countWins(m.winners, 0) === 2 ? 0 : countWins(m.winners, 1) === 2 ? 1 : null;

const applyPoint = (m, player) => {
  if (getMatchWinner(m) !== null) return m; // match is over

  const scores = m.scores.map((row) => [...row]);
  const winners = [...m.winners];
  scores[player][m.game] += 1;

  const mine = scores[player][m.game];
  const theirs = scores[1 - player][m.game];
  const next = { ...m, scores, winners };

  if (isGameWon(mine, theirs)) {
    winners[m.game] = player;
    const matchOver = countWins(winners, player) === 2;
    if (!matchOver && m.game < GAMES - 1) {
      next.game = m.game + 1; // start next game...
      next.left = 1 - m.left; // ...and switch sides
      next.midSwapped = false;
    }
  } else if (m.game === GAMES - 1 && !m.midSwapped && mine === 11) {
    // deciding game: players change ends when the first side reaches 11
    next.left = 1 - m.left;
    next.midSwapped = true;
  }
  return next;
};

const reducer = (state, action) => {
  switch (action.type) {
    case "POINT": {
      const next = applyPoint(state.present, action.player);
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

export default function useBadmintonMatch() {
  const [{ present: m, past }, dispatch] = useReducer(reducer, null, initialMatch);
  const [names, setNames] = useState(["", ""]);

  const displayName = (player) => names[player].trim() || `Player ${player + 1}`;

  const setName = (player, value) =>
    setNames((prev) => prev.map((n, i) => (i === player ? value : n)));

  // side = "left" | "right" -> point goes to whoever is standing there now
  const addPointOnSide = (side) => {
    const player = side === "left" ? m.left : 1 - m.left;
    dispatch({ type: "POINT", player });
  };

  return {
    names,
    setName,
    displayName,
    scores: m.scores,
    winners: m.winners,
    game: m.game,
    left: m.left,
    right: 1 - m.left,
    gamesWon: [countWins(m.winners, 0), countWins(m.winners, 1)],
    matchWinner: getMatchWinner(m),
    canUndo: past.length > 0,
    addPointOnSide,
    undo: () => dispatch({ type: "UNDO" }),
    reset: () => {
      dispatch({ type: "RESET" });
      setNames(["", ""]);
    },
    GAMES,
  };
}