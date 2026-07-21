export const PLAYERS = Object.freeze({ X: 'X', O: 'O' });

export const GAME_STATUS = Object.freeze({
  PLAYING: 'playing',
  ANIMATING_MOVE: 'animatingMove',
  WON: 'won',
  DRAW: 'draw',
  RESETTING: 'resetting',
});

export const WINNING_COMBINATIONS = Object.freeze([
  Object.freeze([0, 1, 2]),
  Object.freeze([3, 4, 5]),
  Object.freeze([6, 7, 8]),
  Object.freeze([0, 3, 6]),
  Object.freeze([1, 4, 7]),
  Object.freeze([2, 5, 8]),
  Object.freeze([0, 4, 8]),
  Object.freeze([2, 4, 6]),
]);

/**
 * @typedef {'X' | 'O'} Player
 * @typedef {'playing' | 'animatingMove' | 'won' | 'draw' | 'resetting'} GameStatus
 * @typedef {{ X: number, O: number, draws: number }} Scores
 * @typedef {{ type: 'continue' | 'win' | 'draw', player: Player, winningCells: number[] }} PendingOutcome
 * @typedef {{
 *   board: Array<Player | null>,
 *   currentPlayer: Player,
 *   status: GameStatus,
 *   winner: Player | null,
 *   winningCells: number[],
 *   moveCount: number,
 *   scores: Scores,
 *   pendingOutcome: PendingOutcome | null,
 * }} GameState
 */

const safeScore = (value) => (
  Number.isInteger(value) && value >= 0 ? value : 0
);

/**
 * Create a clean round, optionally preserving sanitized match scores.
 * @param {Partial<Scores>} [scores]
 * @returns {GameState}
 */
export function createGameState(scores = {}) {
  return {
    board: Array(9).fill(null),
    currentPlayer: PLAYERS.X,
    status: GAME_STATUS.PLAYING,
    winner: null,
    winningCells: [],
    moveCount: 0,
    scores: {
      X: safeScore(scores.X),
      O: safeScore(scores.O),
      draws: safeScore(scores.draws),
    },
    pendingOutcome: null,
  };
}

/**
 * Return the first winning combination, or an empty array.
 * @param {Array<Player | null>} board
 * @returns {number[]}
 */
export function findWinningCells(board) {
  if (!Array.isArray(board) || board.length !== 9) {
    return [];
  }

  const combination = WINNING_COMBINATIONS.find(([a, b, c]) => (
    board[a] !== null && board[a] === board[b] && board[a] === board[c]
  ));

  return combination ? [...combination] : [];
}

/**
 * Determine whether a full board has no winning combination.
 * @param {Array<Player | null>} board
 * @returns {boolean}
 */
export function isDraw(board) {
  return Array.isArray(board)
    && board.length === 9
    && board.every((cell) => cell !== null)
    && findWinningCells(board).length === 0;
}

/**
 * Validate and stage one move. The next turn/result is finalized by completeMove.
 * @param {GameState} state
 * @param {number} cellIndex
 * @returns {{ state: GameState, accepted: boolean, event: null | { type: 'move', index: number, player: Player, outcome: PendingOutcome } }}
 */
export function attemptMove(state, cellIndex) {
  const isValidIndex = Number.isInteger(cellIndex) && cellIndex >= 0 && cellIndex < 9;
  if (state.status !== GAME_STATUS.PLAYING || !isValidIndex || state.board[cellIndex] !== null) {
    return { state, accepted: false, event: null };
  }

  const board = [...state.board];
  board[cellIndex] = state.currentPlayer;
  const winningCells = findWinningCells(board);
  const moveCount = state.moveCount + 1;

  /** @type {PendingOutcome} */
  let outcome = {
    type: 'continue',
    player: state.currentPlayer,
    winningCells: [],
  };

  if (winningCells.length > 0) {
    outcome = {
      type: 'win',
      player: state.currentPlayer,
      winningCells,
    };
  } else if (moveCount === 9) {
    outcome = {
      type: 'draw',
      player: state.currentPlayer,
      winningCells: [],
    };
  }

  const nextState = {
    ...state,
    board,
    moveCount,
    status: GAME_STATUS.ANIMATING_MOVE,
    pendingOutcome: outcome,
  };

  return {
    state: nextState,
    accepted: true,
    event: {
      type: 'move',
      index: cellIndex,
      player: state.currentPlayer,
      outcome,
    },
  };
}

/**
 * Finalize the staged move after its placement animation.
 * @param {GameState} state
 * @returns {GameState}
 */
export function completeMove(state) {
  if (state.status !== GAME_STATUS.ANIMATING_MOVE || state.pendingOutcome === null) {
    return state;
  }

  const outcome = state.pendingOutcome;

  if (outcome.type === 'win') {
    return {
      ...state,
      status: GAME_STATUS.WON,
      winner: outcome.player,
      winningCells: [...outcome.winningCells],
      scores: {
        ...state.scores,
        [outcome.player]: state.scores[outcome.player] + 1,
      },
      pendingOutcome: null,
    };
  }

  if (outcome.type === 'draw') {
    return {
      ...state,
      status: GAME_STATUS.DRAW,
      scores: {
        ...state.scores,
        draws: state.scores.draws + 1,
      },
      pendingOutcome: null,
    };
  }

  return {
    ...state,
    currentPlayer: state.currentPlayer === PLAYERS.X ? PLAYERS.O : PLAYERS.X,
    status: GAME_STATUS.PLAYING,
    pendingOutcome: null,
  };
}

/**
 * Start a fresh round while keeping the current match scores.
 * @param {GameState} state
 * @returns {GameState}
 */
export function resetRound(state) {
  return createGameState(state.scores);
}

/**
 * Clear the board and all match scores.
 * @returns {GameState}
 */
export function resetScores() {
  return createGameState();
}
