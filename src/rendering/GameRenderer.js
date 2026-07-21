import p5 from 'p5';
import { calculateBoardGeometry, getWinningLine, hitTestCell } from './geometry.js';

const COLORS = Object.freeze({
  x: [236, 178, 255],
  o: [166, 230, 255],
  text: [238, 241, 255],
  cellTop: [43, 53, 76],
  cellBottom: [28, 37, 57],
});

const easeOutCubic = (value) => 1 - ((1 - value) ** 3);
const easeInCubic = (value) => value ** 3;
const clamp01 = (value) => Math.min(Math.max(value, 0), 1);

export class GameRenderer {
  /**
   * @param {HTMLElement} container
   * @param {{ reducedMotion?: boolean }} [options]
   */
  constructor(container, options = {}) {
    this.container = container;
    this.reducedMotion = Boolean(options.reducedMotion);
    this.state = null;
    this.geometry = calculateBoardGeometry(320);
    this.hoverIndex = null;
    this.focusIndex = null;
    this.moveAnimations = new Map();
    this.resetAnimation = null;
    this.resultAnimation = null;
    this.particles = [];
    this.p = null;

    this.sketch = new p5((sketch) => {
      sketch.setup = () => this.setup(sketch);
      sketch.draw = () => this.draw(sketch);
    });
  }

  setup(sketch) {
    this.p = sketch;
    const size = this.measureCanvas();
    const canvas = sketch.createCanvas(size, size);
    canvas.parent(this.container);
    sketch.pixelDensity(Math.min(window.devicePixelRatio || 1, 2));
    sketch.strokeCap(sketch.ROUND);
    sketch.noLoop();
    this.updateGeometry(size);

    if ('ResizeObserver' in window) {
      this.resizeObserver = new ResizeObserver(() => this.resize());
      this.resizeObserver.observe(this.container);
    } else {
      this.boundResize = () => this.resize();
      window.addEventListener('resize', this.boundResize);
    }

    sketch.redraw();
  }

  measureCanvas() {
    return Math.max(240, Math.round(this.container.clientWidth || 320));
  }

  updateGeometry(size) {
    this.geometry = calculateBoardGeometry(size);
    this.container.style.setProperty('--board-pad', `${this.geometry.padding}px`);
    this.container.style.setProperty('--board-gap', `${this.geometry.gap}px`);
    this.container.style.setProperty('--cell-radius', `${this.geometry.cellRadius}px`);
  }

  resize() {
    if (!this.p) return;
    const size = this.measureCanvas();
    if (size === this.geometry.size) return;
    this.p.resizeCanvas(size, size, true);
    this.updateGeometry(size);
    this.requestFrame();
  }

  setState(state) {
    this.state = state;
    this.requestFrame();
  }

  setHoverIndex(index) {
    if (this.hoverIndex === index) return;
    this.hoverIndex = index;
    this.requestFrame();
  }

  setFocusIndex(index) {
    if (this.focusIndex === index) return;
    this.focusIndex = index;
    this.requestFrame();
  }

  setReducedMotion(reducedMotion) {
    const nextValue = Boolean(reducedMotion);
    if (nextValue === this.reducedMotion) return;
    this.reducedMotion = nextValue;
    if (nextValue) {
      this.cancelAnimations();
    }
    this.requestFrame();
  }

  cellAtClientPoint(clientX, clientY) {
    const rect = this.container.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return null;
    const x = ((clientX - rect.left) / rect.width) * this.geometry.size;
    const y = ((clientY - rect.top) / rect.height) * this.geometry.size;
    return hitTestCell(x, y, this.geometry);
  }

  animateMove(index, player) {
    if (this.reducedMotion || !this.p) {
      this.requestFrame();
      return Promise.resolve();
    }

    return new Promise((resolve) => {
      this.moveAnimations.set(index, {
        player,
        startedAt: performance.now(),
        duration: player === 'X' ? 330 : 380,
        resolve,
      });
      this.requestFrame();
    });
  }

  playResult(state) {
    this.resultAnimation = null;
    this.particles = [];

    if (this.reducedMotion) {
      this.requestFrame();
      return;
    }

    this.resultAnimation = {
      type: state.status,
      startedAt: performance.now(),
      duration: state.status === 'won' ? 900 : 680,
      particlesSpawned: false,
    };
    this.requestFrame();
  }

  playReset() {
    this.cancelAnimations();

    if (this.reducedMotion || !this.p) {
      this.requestFrame();
      return Promise.resolve();
    }

    return new Promise((resolve) => {
      this.resetAnimation = {
        startedAt: performance.now(),
        duration: 250,
        resolve,
      };
      this.requestFrame();
    });
  }

  cancelAnimations() {
    this.moveAnimations.forEach((animation) => animation.resolve());
    this.moveAnimations.clear();

    if (this.resetAnimation) {
      this.resetAnimation.resolve();
      this.resetAnimation = null;
    }

    this.resultAnimation = null;
    this.particles = [];
    this.requestFrame();
  }

  requestFrame() {
    if (!this.p) return;
    this.p.loop();
  }

  draw(sketch) {
    const now = performance.now();
    sketch.clear();

    let resetAlpha = 1;
    let resetScale = 1;
    if (this.resetAnimation) {
      const resetProgress = clamp01((now - this.resetAnimation.startedAt) / this.resetAnimation.duration);
      const easedReset = easeInCubic(resetProgress);
      resetAlpha = 1 - easedReset;
      resetScale = 1 - (easedReset * 0.18);

      if (resetProgress >= 1) {
        const { resolve } = this.resetAnimation;
        this.resetAnimation = null;
        resolve();
      }
    }

    const resultProgress = this.getResultProgress(now);
    const drawPulse = this.resultAnimation?.type === 'draw'
      ? Math.sin(resultProgress * Math.PI * 3) * (1 - resultProgress)
      : 0;

    this.drawCells(sketch, drawPulse);
    this.drawMarks(sketch, now, resetAlpha, resetScale);
    this.drawWinLine(sketch, resultProgress);
    this.updateAndDrawParticles(sketch);

    this.finishMoveAnimations(now);
    this.finishResultAnimation(resultProgress);

    if (!this.hasActiveAnimation()) {
      sketch.noLoop();
    }
  }

  drawCells(sketch, drawPulse) {
    const activePreview = this.focusIndex ?? this.hoverIndex;
    const winningSet = new Set(this.state?.winningCells ?? []);

    this.geometry.cells.forEach((cell) => {
      const isHovered = activePreview === cell.index
        && this.state?.status === 'playing'
        && this.state.board[cell.index] === null;
      const isWinning = winningSet.has(cell.index);
      const pulseLift = drawPulse > 0 ? drawPulse * 9 : 0;
      const context = sketch.drawingContext;
      const gradient = context.createLinearGradient(cell.x, cell.y, cell.x, cell.y + cell.height);
      gradient.addColorStop(0, `rgba(${COLORS.cellTop.join(',')},${isHovered ? 0.88 : 0.72})`);
      gradient.addColorStop(1, `rgba(${COLORS.cellBottom.join(',')},${isHovered ? 0.94 : 0.78})`);

      context.save();
      if (isHovered || isWinning) {
        const glowColor = isWinning
          ? (this.state?.winner === 'X' ? COLORS.x : COLORS.o)
          : (this.state?.currentPlayer === 'X' ? COLORS.x : COLORS.o);
        context.shadowColor = `rgba(${glowColor.join(',')},${isWinning ? 0.44 : 0.2})`;
        context.shadowBlur = isWinning ? 24 : 14;
      }

      sketch.fill(255);
      context.fillStyle = gradient;
      const border = isWinning ? 110 : (isHovered ? 72 : 28);
      sketch.stroke(255);
      context.strokeStyle = `rgba(224,231,255,${(border + pulseLift) / 255})`;
      context.lineWidth = isWinning ? 1.6 : 1;
      sketch.rect(cell.x, cell.y, cell.width, cell.height, this.geometry.cellRadius);
      context.restore();

      if (isHovered) {
        this.drawMark(sketch, this.state.currentPlayer, cell, 1, 0.15, 1);
      }
    });
  }

  drawMarks(sketch, now, resetAlpha, resetScale) {
    if (!this.state) return;

    this.state.board.forEach((player, index) => {
      if (!player) return;
      const animation = this.moveAnimations.get(index);
      const progress = animation
        ? easeOutCubic(clamp01((now - animation.startedAt) / animation.duration))
        : 1;
      this.drawMark(sketch, player, this.geometry.cells[index], progress, resetAlpha, resetScale);
    });
  }

  drawMark(sketch, player, cell, progress, alpha = 1, scale = 1) {
    const color = player === 'X' ? COLORS.x : COLORS.o;
    const context = sketch.drawingContext;
    const halfSize = (this.geometry.symbolSize * scale) / 2;
    const pulse = progress < 1 ? 1 + (Math.sin(progress * Math.PI) * 0.045) : 1;
    const radius = halfSize * pulse;

    context.save();
    context.globalAlpha = alpha;
    context.shadowColor = `rgba(${color.join(',')},0.62)`;
    context.shadowBlur = alpha < 0.3 ? 10 : 18;
    sketch.noFill();
    sketch.stroke(255);
    context.strokeStyle = `rgb(${color.join(',')})`;
    context.lineWidth = this.geometry.lineWidth;
    context.lineCap = 'round';

    if (player === 'X') {
      const firstStroke = clamp01(progress * 1.75);
      const secondStroke = clamp01((progress - 0.38) * 1.62);
      sketch.line(
        cell.centerX - radius,
        cell.centerY - radius,
        cell.centerX - radius + ((radius * 2) * firstStroke),
        cell.centerY - radius + ((radius * 2) * firstStroke),
      );

      if (secondStroke > 0) {
        sketch.line(
          cell.centerX + radius,
          cell.centerY - radius,
          cell.centerX + radius - ((radius * 2) * secondStroke),
          cell.centerY - radius + ((radius * 2) * secondStroke),
        );
      }
    } else {
      sketch.arc(
        cell.centerX,
        cell.centerY,
        radius * 2,
        radius * 2,
        -sketch.HALF_PI,
        -sketch.HALF_PI + (sketch.TWO_PI * progress),
      );
    }

    context.restore();
  }

  getResultProgress(now) {
    if (!this.resultAnimation) return 1;
    return clamp01((now - this.resultAnimation.startedAt) / this.resultAnimation.duration);
  }

  drawWinLine(sketch, resultProgress) {
    if (this.state?.status !== 'won') return;
    const line = getWinningLine(this.state.winningCells, this.geometry);
    if (!line) return;

    const progress = this.resultAnimation
      ? easeOutCubic(clamp01(resultProgress * 1.45))
      : 1;
    const color = this.state.winner === 'X' ? COLORS.x : COLORS.o;
    const endX = line.start.x + ((line.end.x - line.start.x) * progress);
    const endY = line.start.y + ((line.end.y - line.start.y) * progress);
    const context = sketch.drawingContext;

    context.save();
    context.shadowColor = `rgba(${color.join(',')},0.95)`;
    context.shadowBlur = 24;
    sketch.stroke(255);
    context.strokeStyle = `rgba(${color.join(',')},0.96)`;
    context.lineWidth = Math.max(4, this.geometry.lineWidth * 0.55);
    context.lineCap = 'round';
    sketch.line(line.start.x, line.start.y, endX, endY);
    context.restore();

    if (
      this.resultAnimation
      && !this.resultAnimation.particlesSpawned
      && resultProgress >= 0.62
    ) {
      this.spawnParticles(line, color);
      this.resultAnimation.particlesSpawned = true;
    }
  }

  spawnParticles(line, baseColor) {
    if (this.reducedMotion || !this.p) return;
    const originX = (line.start.x + line.end.x) / 2;
    const originY = (line.start.y + line.end.y) / 2;
    const particleCount = this.geometry.size < 360 ? 22 : 34;

    this.particles = Array.from({ length: particleCount }, (_, index) => {
      const angle = this.p.random(-this.p.PI, 0);
      const speed = this.p.random(this.geometry.size * 0.11, this.geometry.size * 0.27);
      return {
        x: originX + this.p.random(-this.geometry.cellSize, this.geometry.cellSize),
        y: originY + this.p.random(-10, 10),
        velocityX: Math.cos(angle) * speed,
        velocityY: Math.sin(angle) * speed,
        gravity: this.geometry.size * 0.33,
        rotation: this.p.random(this.p.TWO_PI),
        rotationSpeed: this.p.random(-4, 4),
        size: this.p.random(3, 7),
        lifetime: this.p.random(0.75, 1.25),
        age: 0,
        color: index % 3 === 0 ? COLORS.text : baseColor,
      };
    });
  }

  updateAndDrawParticles(sketch) {
    if (this.particles.length === 0) return;
    const elapsed = Math.min(sketch.deltaTime / 1000, 0.034);

    this.particles.forEach((particle) => {
      particle.age += elapsed;
      particle.velocityY += particle.gravity * elapsed;
      particle.x += particle.velocityX * elapsed;
      particle.y += particle.velocityY * elapsed;
      particle.rotation += particle.rotationSpeed * elapsed;
      const alpha = clamp01(1 - (particle.age / particle.lifetime));

      sketch.push();
      sketch.translate(particle.x, particle.y);
      sketch.rotate(particle.rotation);
      sketch.noStroke();
      sketch.fill(...particle.color, alpha * 220);
      sketch.rect(
        -particle.size,
        -(particle.size * 0.35),
        particle.size * 2,
        particle.size * 0.7,
        particle.size,
      );
      sketch.pop();
    });

    this.particles = this.particles.filter((particle) => particle.age < particle.lifetime);
  }

  finishMoveAnimations(now) {
    this.moveAnimations.forEach((animation, index) => {
      if ((now - animation.startedAt) < animation.duration) return;
      this.moveAnimations.delete(index);
      animation.resolve();
    });
  }

  finishResultAnimation(progress) {
    if (!this.resultAnimation || progress < 1) return;
    this.resultAnimation = null;
  }

  hasActiveAnimation() {
    return this.moveAnimations.size > 0
      || this.resetAnimation !== null
      || this.resultAnimation !== null
      || this.particles.length > 0;
  }

  destroy() {
    this.cancelAnimations();
    this.resizeObserver?.disconnect();
    if (this.boundResize) {
      window.removeEventListener('resize', this.boundResize);
    }
    this.sketch.remove();
  }
}
