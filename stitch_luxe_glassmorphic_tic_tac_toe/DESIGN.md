---
name: Luminous Play
colors:
  surface: '#0b1326'
  surface-dim: '#0b1326'
  surface-bright: '#31394d'
  surface-container-lowest: '#060e20'
  surface-container-low: '#131b2e'
  surface-container: '#171f33'
  surface-container-high: '#222a3d'
  surface-container-highest: '#2d3449'
  on-surface: '#dae2fd'
  on-surface-variant: '#d4c0d7'
  inverse-surface: '#dae2fd'
  inverse-on-surface: '#283044'
  outline: '#9d8ba0'
  outline-variant: '#514255'
  surface-tint: '#ecb2ff'
  primary: '#ecb2ff'
  on-primary: '#520071'
  primary-container: '#bd00ff'
  on-primary-container: '#ffffff'
  inverse-primary: '#9900cf'
  secondary: '#a6e6ff'
  on-secondary: '#003543'
  secondary-container: '#14d1ff'
  on-secondary-container: '#00566b'
  tertiary: '#ffb1c6'
  on-tertiary: '#650030'
  tertiary-container: '#da2c76'
  on-tertiary-container: '#fffeff'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#f8d8ff'
  primary-fixed-dim: '#ecb2ff'
  on-primary-fixed: '#320047'
  on-primary-fixed-variant: '#74009f'
  secondary-fixed: '#b7eaff'
  secondary-fixed-dim: '#4cd6ff'
  on-secondary-fixed: '#001f28'
  on-secondary-fixed-variant: '#004e60'
  tertiary-fixed: '#ffd9e1'
  tertiary-fixed-dim: '#ffb1c6'
  on-tertiary-fixed: '#3f001b'
  on-tertiary-fixed-variant: '#8e0046'
  background: '#0b1326'
  on-background: '#dae2fd'
  surface-variant: '#2d3449'
typography:
  display:
    fontFamily: Quicksand
    fontSize: 64px
    fontWeight: '700'
    lineHeight: '1.1'
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Quicksand
    fontSize: 32px
    fontWeight: '700'
    lineHeight: '1.2'
  headline-lg-mobile:
    fontFamily: Quicksand
    fontSize: 24px
    fontWeight: '700'
    lineHeight: '1.2'
  body-md:
    fontFamily: Quicksand
    fontSize: 18px
    fontWeight: '500'
    lineHeight: '1.6'
  label-caps:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '700'
    lineHeight: '1'
    letterSpacing: 0.1em
rounded:
  sm: 0.5rem
  DEFAULT: 1rem
  md: 1.5rem
  lg: 2rem
  xl: 3rem
  full: 9999px
spacing:
  unit: 8px
  container-padding: 2rem
  grid-gap: 1.5rem
  max-width: 1200px
---

## Brand & Style

The design system is centered on a "Digital Ethereal" aesthetic, blending the playful nature of a classic game with the sophisticated polish of modern Glassmorphism. The target audience is casual gamers who appreciate high-end, tactile digital interfaces. 

The visual narrative relies on transparency, light refraction, and soft depth. By using a "Glass-Skeuomorphic" approach, the UI feels like physical translucent acrylic floating over a vibrant, moving background. The emotional response should be one of calm engagement, premium quality, and joyful interaction.

**Key Stylistic Pillars:**
- **Translucency:** Every container uses backdrop filters to create a sense of layered depth.
- **Vibrancy:** High-saturation accents contrast against soft, frosted surfaces.
- **Fluidity:** Motion and gradients are used to guide the eye and provide feedback.

## Colors

The palette is built on a deep, obsidian neutral base to allow the glass effects and vibrant accents to pop. The primary colors are not static; they are intended to be used as gradients or glow effects.

- **Primary (Electric Purple):** Used for "X" markers and primary action states.
- **Secondary (Neon Teal):** Used for "O" markers and success indicators.
- **Tertiary (Soft Pink):** Reserved for special highlights, streaks, or secondary interactive elements.
- **Glass Base:** A semi-transparent white (`rgba(255, 255, 255, 0.05)`) with a high background blur (20px-40px).
- **Surface Stroke:** A subtle top-down gradient border (`rgba(255,255,255, 0.2)` to `rgba(255,255,255, 0)`) to simulate a light-catching edge.

## Typography

This design system utilizes **Quicksand** as the primary typeface to reinforce the friendly, rounded aesthetic. Its soft terminals perfectly complement the large corner radii of the UI. For technical data or small utility labels, **Inter** is used to provide a grounded, legible contrast.

**Usage Rules:**
- **Display:** Used for game scores or "Winner" announcements. Should often be applied with a gradient fill.
- **Headlines:** Used for section titles and card headers.
- **Body:** All instructions and player names.
- **Label Caps:** Small metadata, such as "Your Turn" or "Round 5."

## Layout & Spacing

The layout is centered and spacious, emphasizing the game board as the hero element. We use a **No Grid** approach for the main shell, relying on flexible flexbox containers and significant padding to maintain an "airy" feel.

- **Game Board:** A fixed-aspect ratio grid (1:1) that scales fluidly based on the viewport height, ensuring it is always visible without scrolling.
- **Margins:** Generous outer margins (32px+) prevent the glass containers from feeling cramped.
- **Responsive Reflow:** On mobile, the player stats move from the sides of the board to a horizontal stack above/below the board.

## Elevation & Depth

Depth is achieved through **Backdrop Blurs** and **Ambient Glows** rather than traditional black shadows.

1.  **Level 0 (Background):** A deep dark mesh gradient of purple and blue.
2.  **Level 1 (Cards/Board):** `backdrop-filter: blur(20px)` with a 1px white border at 10% opacity.
3.  **Level 2 (Floating Elements/Modals):** `backdrop-filter: blur(40px)` with an outer glow that matches the element’s primary accent color (e.g., a soft purple shadow for an "X" card).
4.  **Interactive Depth:** When a button is hovered, its "inner glow" increases, making it appear to emit light onto the glass surface beneath it.

## Shapes

The design system embraces extreme roundedness. Sharp corners are strictly avoided to maintain the playful, organic feel.

- **Standard Elements:** Use `rounded-2xl` (1rem).
- **Primary Cards & Game Board:** Use `rounded-3xl` (1.5rem).
- **Interactive Triggers (Buttons/Chips):** Always use **Pill-shaped** (full rounding) to make them feel touchable and safe.
- **The "X" and "O" Markers:** Should have rounded caps on the stroke to match the typography and container corners.

## Components

### Buttons
- **Primary:** Vibrant gradient backgrounds (Purple to Blue). On hover, add a `box-shadow` glow of the same color and scale the button by 1.05x.
- **Secondary (Glass):** Transparent background with a `backdrop-filter` and a white border. Light fill on hover.

### The Game Grid
- The 3x3 grid cells should not have hard internal borders. Instead, use "floating" glass tiles for each cell with a 12px gap between them.
- **Winning Line:** A neon glowing stroke that "draws" itself over the winning cells.

### Glassy Cards
- Used for Player Stats and Settings. 
- Features a top-heavy padding to give the title breathing room.
- Inner elements should be separated by thin, low-opacity separators (`rgba(255,255,255,0.05)`).

### Status Indicators
- **Turn Indicator:** A soft "breathing" glow animation around the active player's card.
- **Chips:** Small, pill-shaped tags used for "Online" or "VS CPU" status, using semi-transparent fills.

### Inputs
- Backgrounds are dark, recessed glass (`rgba(0,0,0,0.2)`). Focus states should trigger a neon border glow.