import { describe, expect, it } from 'vitest';
import {
  GAME_STATUS,
  WINNING_COMBINATIONS,
  attemptMove,
  completeMove,
  createGameState,
  findWinningCells,
  isDraw,
  resetRound,
  resetScores,
} from '../src/game/gameState.js';

const drawBoard = ['X', 'O', 'X', 'X', 'O', 'O', 'O', 'X', 'X'];

describe('winning rules', () => {
  it.each(['X', 'O'])('detects all eight winning combinations for Player %s', (player) => {
    WINNING_COMBINATIONS.forEach((combination) => {
      const board = Array(9).fill(null);
      combination.forEach((index) => {
        board[index] = player;
      });
      expect(findWinningCells(board)).toEqual(combination);
    });
  });

  it('returns no winning cells for a non-winning board', () => {
    expect(findWinningCells(['X', 'O', null, null, 'X', null, null, null, 'O'])).toEqual([]);
  });

  it('detects a full draw but not a full winning board', () => {
    expect(isDraw(drawBoard)).toBe(true);
    expect(isDraw(['X', 'X', 'X', 'O', 'O', 'X', 'O', 'X', 'O'])).toBe(false);
  });
});

describe('move transitions', () => {
  it('stages a valid move before changing turns', () => {
    const initial = createGameState();
    const result = attemptMove(initial, 4);

    expect(result.accepted).toBe(true);
    expect(result.state).not.toBe(initial);
    expect(result.state.board[4]).toBe('X');
    expect(result.state.currentPlayer).toBe('X');
    expect(result.state.status).toBe(GAME_STATUS.ANIMATING_MOVE);
    expect(result.event).toMatchObject({ type: 'move', index: 4, player: 'X' });
  });

  it('switches players only when the staged animation completes', () => {
    const staged = attemptMove(createGameState(), 0).state;
    const resolved = completeMove(staged);

    expect(resolved.status).toBe(GAME_STATUS.PLAYING);
    expect(resolved.currentPlayer).toBe('O');
    expect(resolved.pendingOutcome).toBeNull();
  });

  it('rejects occupied, out-of-range, and non-integer cells without cloning state', () => {
    const occupied = completeMove(attemptMove(createGameState(), 0).state);

    for (const index of [0, -1, 9, 1.5, Number.NaN]) {
      const result = attemptMove(occupied, index);
      expect(result.accepted).toBe(false);
      expect(result.state).toBe(occupied);
      expect(result.event).toBeNull();
    }
  });

  it('blocks a second move while the first move is animating', () => {
    const staged = attemptMove(createGameState(), 0).state;
    const blocked = attemptMove(staged, 1);

    expect(blocked.accepted).toBe(false);
    expect(blocked.state).toBe(staged);
  });

  it.each([GAME_STATUS.WON, GAME_STATUS.DRAW, GAME_STATUS.RESETTING])(
    'blocks moves while status is %s',
    (status) => {
      const state = { ...createGameState(), status };
      expect(attemptMove(state, 0)).toEqual({ state, accepted: false, event: null });
    },
  );
});

describe('round completion and scores', () => {
  it.each(['X', 'O'])('awards Player %s one point for a win', (player) => {
    const state = {
      ...createGameState({ X: 2, O: 3, draws: 1 }),
      board: [player, player, null, null, null, null, null, null, null],
      currentPlayer: player,
      moveCount: 2,
    };

    const staged = attemptMove(state, 2).state;
    const won = completeMove(staged);

    expect(won.status).toBe(GAME_STATUS.WON);
    expect(won.winner).toBe(player);
    expect(won.winningCells).toEqual([0, 1, 2]);
    expect(won.scores[player]).toBe(state.scores[player] + 1);
  });

  it('awards one draw and records no winner', () => {
    const state = {
      ...createGameState(),
      board: ['X', 'O', 'X', 'X', 'O', 'O', 'O', 'X', null],
      currentPlayer: 'X',
      moveCount: 8,
    };

    const drawn = completeMove(attemptMove(state, 8).state);
    expect(drawn.status).toBe(GAME_STATUS.DRAW);
    expect(drawn.winner).toBeNull();
    expect(drawn.scores.draws).toBe(1);
  });

  it('cannot increment a terminal score twice', () => {
    const state = {
      ...createGameState(),
      board: ['X', 'X', null, 'O', 'O', null, null, null, null],
      moveCount: 4,
    };

    const won = completeMove(attemptMove(state, 2).state);
    const completedAgain = completeMove(won);

    expect(completedAgain).toBe(won);
    expect(completedAgain.scores.X).toBe(1);
  });

  it('preserves scores but resets the board and starter for a new round', () => {
    const state = {
      ...createGameState({ X: 3, O: 2, draws: 4 }),
      board: ['O', null, null, null, null, null, null, null, null],
      currentPlayer: 'O',
      moveCount: 1,
    };

    const freshRound = resetRound(state);
    expect(freshRound.scores).toEqual({ X: 3, O: 2, draws: 4 });
    expect(freshRound.board).toEqual(Array(9).fill(null));
    expect(freshRound.currentPlayer).toBe('X');
    expect(freshRound.status).toBe(GAME_STATUS.PLAYING);
  });

  it('clears scores and the board for a full reset', () => {
    expect(resetScores()).toEqual(createGameState());
  });

  it('sanitizes unusable incoming score values', () => {
    expect(createGameState({ X: -1, O: 2.5, draws: 7 }).scores).toEqual({
      X: 0,
      O: 0,
      draws: 7,
    });
  });
});
