# Luminous Tic-Tac-Toe

A polished local two-player Tic-Tac-Toe game with an animated p5.js board, a luminous glass interface, and keyboard-friendly controls. The project is built with vanilla JavaScript—no UI framework required.

![Luminous Tic-Tac-Toe design reference](./stitch_luxe_glassmorphic_tic_tac_toe/screen.png)

## Features

- Local Player X versus Player O gameplay
- Animated X and O placement rendered with p5.js
- Win detection across all eight winning combinations
- Animated winning line, cell highlights, and celebration particles
- Draw detection and dedicated draw feedback
- Session-based win and draw scores
- New-round and confirmed full-score reset controls
- Responsive board geometry for desktop, tablet, and mobile
- Mouse, touch, and keyboard interaction
- Arrow-key navigation within the board
- Accessible cell labels and live game-status announcements
- Reduced-motion support through the operating-system preference

## Built With

- HTML5 and modern CSS
- Vanilla JavaScript with ES modules
- [p5.js](https://p5js.org/) for canvas rendering and animation
- [Vite](https://vite.dev/) for local development and production builds
- [Vitest](https://vitest.dev/) for automated tests
- [pnpm](https://pnpm.io/) for dependency management

## Getting Started

### Prerequisites

- Node.js 22.12 or newer
- pnpm 11

### Install and run

```bash
pnpm install
pnpm dev
```

Open the local URL printed by Vite in your browser.

## Available Commands

| Command | Purpose |
| --- | --- |
| `pnpm dev` | Start the Vite development server |
| `pnpm test` | Run the complete test suite once |
| `pnpm test:watch` | Run tests in watch mode |
| `pnpm build` | Create the optimized production build |
| `pnpm preview` | Preview the production build locally |

## How to Play

1. Player X starts every round.
2. Select an empty cell to place the current player's mark.
3. The first player to complete a row, column, or diagonal wins.
4. Select **New Game** to clear the board while preserving the scores.
5. Select the reset button to clear both the board and all scores.

### Keyboard controls

| Input | Action |
| --- | --- |
| `Tab` / `Shift + Tab` | Enter or leave the game board |
| Arrow keys | Move between board cells |
| `Enter` or `Space` | Select the focused cell |

## Project Structure

```text
.
├── index.html
├── src/
│   ├── game/          # Pure game state and rules
│   ├── rendering/     # p5.js renderer and shared geometry
│   ├── ui/            # DOM synchronization and accessibility
│   ├── main.js
│   └── styles.css
├── tests/             # Game-rule and geometry tests
├── stitch_luxe_glassmorphic_tic_tac_toe/
│   └── ...            # Original visual design handoff
├── package.json
├── pnpm-lock.yaml
└── vite.config.js
```

## Architecture

The game rules are independent of both the DOM and p5.js. A move is first validated and staged by the pure game-state module, rendered as an animation, and then resolved into the next turn, win, or draw. This keeps scoring deterministic and prevents rapid input from creating duplicate moves.

The board renderer and the accessible HTML control grid share the same geometry calculations. Canvas visuals, pointer hit targets, and keyboard focus therefore remain aligned when the viewport changes.

## Accessibility

- Every cell has a position-aware accessible label.
- Status changes are announced through an `aria-live` region.
- The board uses roving keyboard focus and arrow-key navigation.
- Active-player state uses text and shape in addition to color.
- Focus indicators remain visible over the canvas.
- `prefers-reduced-motion` disables placement animation, pulses, and particles.
- The score-reset dialog restores focus when it closes.

## Testing

Run the automated suite with:

```bash
pnpm test
```

The tests cover winning combinations for both players, draw detection, invalid moves, animation-state locking, score updates, round resets, responsive board geometry, pointer hit testing, and winning-line coordinates.

## Production Build

```bash
pnpm build
pnpm preview
```

Vite writes the production site to `dist/`. Asset paths are relative, so the generated site can be deployed to static hosts such as GitHub Pages, Cloudflare Pages, Netlify, or Vercel.

## First-Release Boundaries

Scores are kept only for the current browser session. Computer opponents, sound, persistent scores, themes, match history, and online multiplayer are intentionally left for later releases.

## Design Reference

The original Stitch mockup, design tokens, and reference image are preserved in [`stitch_luxe_glassmorphic_tic_tac_toe/`](./stitch_luxe_glassmorphic_tic_tac_toe/). The production application replaces the mockup's Tailwind CDN and inline JavaScript with modular source code.
