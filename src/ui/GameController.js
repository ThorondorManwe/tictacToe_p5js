import {
  GAME_STATUS,
  attemptMove,
  completeMove,
  createGameState,
  resetRound,
  resetScores,
} from '../game/gameState.js';
import { GameRenderer } from '../rendering/GameRenderer.js';

const CELL_NAMES = Object.freeze([
  'Top-left',
  'Top-center',
  'Top-right',
  'Middle-left',
  'Center',
  'Middle-right',
  'Bottom-left',
  'Bottom-center',
  'Bottom-right',
]);

export class GameController {
  constructor() {
    this.state = createGameState();
    this.operationId = 0;
    this.rovingIndex = 0;

    this.elements = {
      stage: document.querySelector('#board-stage'),
      grid: document.querySelector('#board-input-grid'),
      cells: [...document.querySelectorAll('[data-cell]')],
      status: document.querySelector('#game-status'),
      scoreX: document.querySelector('#score-x'),
      scoreO: document.querySelector('#score-o'),
      scoreDraws: document.querySelector('#score-draws'),
      playerXCard: document.querySelector('#player-x-card'),
      playerOCard: document.querySelector('#player-o-card'),
      newGameButton: document.querySelector('#new-game-button'),
      resetScoresButton: document.querySelector('#reset-scores-button'),
      resetDialog: document.querySelector('#reset-dialog'),
      confirmResetButton: document.querySelector('#confirm-reset-button'),
    };

    this.reducedMotionMedia = window.matchMedia('(prefers-reduced-motion: reduce)');
    this.hoverMedia = window.matchMedia('(hover: hover) and (pointer: fine)');
    this.renderer = new GameRenderer(this.elements.stage, {
      reducedMotion: this.reducedMotionMedia.matches,
    });

    this.bindEvents();
    this.renderer.setState(this.state);
    this.renderState();
  }

  bindEvents() {
    this.elements.stage.addEventListener('pointermove', (event) => {
      if (!this.hoverMedia.matches || event.pointerType === 'touch') return;
      this.renderer.setHoverIndex(this.renderer.cellAtClientPoint(event.clientX, event.clientY));
    });

    this.elements.stage.addEventListener('pointerleave', () => {
      this.renderer.setHoverIndex(null);
    });

    this.elements.stage.addEventListener('pointerup', (event) => {
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      const index = this.renderer.cellAtClientPoint(event.clientX, event.clientY);
      if (index !== null) this.activateCell(index);
    });

    this.elements.cells.forEach((cell, index) => {
      cell.addEventListener('click', (event) => {
        if (event.detail === 0) this.activateCell(index);
      });

      cell.addEventListener('keydown', (event) => {
        this.handleGridNavigation(event, index);
      });

      cell.addEventListener('focus', () => {
        this.rovingIndex = index;
        this.updateRovingTabIndex();
        this.renderer.setFocusIndex(index);
      });

      cell.addEventListener('blur', () => {
        this.renderer.setFocusIndex(null);
      });
    });

    this.elements.newGameButton.addEventListener('click', () => this.startNewRound());
    this.elements.resetScoresButton.addEventListener('click', () => {
      this.elements.resetDialog.showModal();
    });
    this.elements.confirmResetButton.addEventListener('click', () => this.clearScores());

    this.elements.resetDialog.addEventListener('close', () => {
      this.elements.resetScoresButton.focus();
    });

    this.reducedMotionMedia.addEventListener('change', (event) => {
      this.renderer.setReducedMotion(event.matches);
    });

    this.hoverMedia.addEventListener('change', (event) => {
      if (!event.matches) this.renderer.setHoverIndex(null);
    });
  }

  handleGridNavigation(event, index) {
    const row = Math.floor(index / 3);
    const column = index % 3;
    let nextIndex = null;

    switch (event.key) {
      case 'ArrowLeft':
        nextIndex = (row * 3) + ((column + 2) % 3);
        break;
      case 'ArrowRight':
        nextIndex = (row * 3) + ((column + 1) % 3);
        break;
      case 'ArrowUp':
        nextIndex = (((row + 2) % 3) * 3) + column;
        break;
      case 'ArrowDown':
        nextIndex = (((row + 1) % 3) * 3) + column;
        break;
      default:
        return;
    }

    event.preventDefault();
    this.rovingIndex = nextIndex;
    this.updateRovingTabIndex();
    this.elements.cells[nextIndex].focus();
  }

  updateRovingTabIndex() {
    this.elements.cells.forEach((cell, index) => {
      cell.tabIndex = index === this.rovingIndex ? 0 : -1;
    });
  }

  async activateCell(index) {
    const result = attemptMove(this.state, index);
    if (!result.accepted) return;

    const currentOperation = ++this.operationId;
    this.state = result.state;
    this.renderer.setState(this.state);
    this.renderState();

    await this.renderer.animateMove(result.event.index, result.event.player);
    if (currentOperation !== this.operationId) return;

    this.state = completeMove(this.state);
    this.renderer.setState(this.state);
    this.renderState();

    if (this.state.status === GAME_STATUS.WON || this.state.status === GAME_STATUS.DRAW) {
      this.renderer.playResult(this.state);
    }
  }

  async startNewRound() {
    await this.resetMatch({ clearScores: false });
  }

  async clearScores() {
    await this.resetMatch({ clearScores: true });
  }

  async resetMatch({ clearScores }) {
    const currentOperation = ++this.operationId;
    this.renderer.cancelAnimations();
    this.state = {
      ...this.state,
      status: GAME_STATUS.RESETTING,
      pendingOutcome: null,
    };
    this.renderer.setState(this.state);
    this.renderState();

    await this.renderer.playReset();
    if (currentOperation !== this.operationId) return;

    this.state = clearScores ? resetScores() : resetRound(this.state);
    this.rovingIndex = 0;
    this.updateRovingTabIndex();
    this.renderer.setHoverIndex(null);
    this.renderer.setFocusIndex(null);
    this.renderer.setState(this.state);
    this.renderState();
  }

  renderState() {
    const { state, elements } = this;
    elements.scoreX.textContent = String(state.scores.X);
    elements.scoreO.textContent = String(state.scores.O);
    elements.scoreDraws.textContent = String(state.scores.draws);

    const xActive = (
      (state.status === GAME_STATUS.PLAYING || state.status === GAME_STATUS.ANIMATING_MOVE)
      && state.currentPlayer === 'X'
    ) || (state.status === GAME_STATUS.WON && state.winner === 'X');
    const oActive = (
      (state.status === GAME_STATUS.PLAYING || state.status === GAME_STATUS.ANIMATING_MOVE)
      && state.currentPlayer === 'O'
    ) || (state.status === GAME_STATUS.WON && state.winner === 'O');

    this.updatePlayerCard(elements.playerXCard, 'X', xActive);
    this.updatePlayerCard(elements.playerOCard, 'O', oActive);
    elements.grid.setAttribute(
      'aria-busy',
      String(state.status === GAME_STATUS.ANIMATING_MOVE || state.status === GAME_STATUS.RESETTING),
    );

    elements.cells.forEach((cell, index) => {
      const occupant = state.board[index];
      const label = occupant ? `Player ${occupant}` : 'empty';
      cell.setAttribute('aria-label', `${CELL_NAMES[index]} cell, ${label}`);
      cell.setAttribute(
        'aria-disabled',
        String(state.status !== GAME_STATUS.PLAYING || occupant !== null),
      );
    });

    this.updateStatus();
  }

  updatePlayerCard(card, player, isActive) {
    card.classList.toggle('is-active', isActive);
    const chip = card.querySelector('.turn-chip');
    const isWinner = this.state.status === GAME_STATUS.WON && this.state.winner === player;
    chip.textContent = isWinner ? 'Winner' : 'Turn';
    card.setAttribute(
      'aria-label',
      `Player ${player}, ${this.state.scores[player]} ${this.state.scores[player] === 1 ? 'win' : 'wins'}${isWinner ? ', winner' : (isActive ? ', current turn' : '')}`,
    );
  }

  updateStatus() {
    const status = this.elements.status;
    status.removeAttribute('data-player');
    status.removeAttribute('data-result');

    switch (this.state.status) {
      case GAME_STATUS.PLAYING:
        status.textContent = `Player ${this.state.currentPlayer}'s turn`;
        status.dataset.player = this.state.currentPlayer;
        break;
      case GAME_STATUS.ANIMATING_MOVE:
        status.textContent = `Player ${this.state.currentPlayer} placed a mark`;
        status.dataset.player = this.state.currentPlayer;
        break;
      case GAME_STATUS.WON:
        status.textContent = `Player ${this.state.winner} wins! Start a new game when you're ready.`;
        status.dataset.result = this.state.winner;
        break;
      case GAME_STATUS.DRAW:
        status.textContent = `It's a draw. Start a new game when you're ready.`;
        status.dataset.result = 'draw';
        break;
      case GAME_STATUS.RESETTING:
        status.textContent = 'Preparing a new game…';
        break;
      default:
        status.textContent = '';
    }
  }
}
