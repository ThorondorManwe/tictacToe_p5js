const clamp = (value, minimum, maximum) => Math.min(Math.max(value, minimum), maximum);

/**
 * @typedef {{ x: number, y: number, width: number, height: number, centerX: number, centerY: number, row: number, column: number, index: number }} CellBounds
 * @typedef {{ size: number, padding: number, gap: number, cellSize: number, cellRadius: number, symbolSize: number, lineWidth: number, cells: CellBounds[] }} BoardGeometry
 */

/**
 * Calculate every board measurement from one square canvas size.
 * @param {number} size
 * @returns {BoardGeometry}
 */
export function calculateBoardGeometry(size) {
  const safeSize = Number.isFinite(size) && size > 0 ? size : 320;
  const padding = clamp(safeSize * 0.038, 11, 20);
  const gap = clamp(safeSize * 0.026, 8, 14);
  const cellSize = (safeSize - (padding * 2) - (gap * 2)) / 3;
  const cellRadius = clamp(cellSize * 0.2, 17, 30);
  const symbolSize = cellSize * 0.48;
  const lineWidth = clamp(cellSize * 0.075, 6, 12);

  const cells = Array.from({ length: 9 }, (_, index) => {
    const row = Math.floor(index / 3);
    const column = index % 3;
    const x = padding + (column * (cellSize + gap));
    const y = padding + (row * (cellSize + gap));

    return {
      x,
      y,
      width: cellSize,
      height: cellSize,
      centerX: x + (cellSize / 2),
      centerY: y + (cellSize / 2),
      row,
      column,
      index,
    };
  });

  return {
    size: safeSize,
    padding,
    gap,
    cellSize,
    cellRadius,
    symbolSize,
    lineWidth,
    cells,
  };
}

/**
 * Map local pointer coordinates to a cell, excluding the gaps.
 * @param {number} x
 * @param {number} y
 * @param {BoardGeometry} geometry
 * @returns {number | null}
 */
export function hitTestCell(x, y, geometry) {
  if (!Number.isFinite(x) || !Number.isFinite(y)) {
    return null;
  }

  const cell = geometry.cells.find((bounds) => (
    x >= bounds.x
    && x <= bounds.x + bounds.width
    && y >= bounds.y
    && y <= bounds.y + bounds.height
  ));

  return cell?.index ?? null;
}

/**
 * Return the center-to-center line for a winning combination.
 * @param {number[]} winningCells
 * @param {BoardGeometry} geometry
 * @returns {{ start: { x: number, y: number }, end: { x: number, y: number } } | null}
 */
export function getWinningLine(winningCells, geometry) {
  if (!Array.isArray(winningCells) || winningCells.length !== 3) {
    return null;
  }

  const first = geometry.cells[winningCells[0]];
  const last = geometry.cells[winningCells[2]];
  if (!first || !last) {
    return null;
  }

  return {
    start: { x: first.centerX, y: first.centerY },
    end: { x: last.centerX, y: last.centerY },
  };
}
