import { describe, expect, it } from 'vitest';
import {
  calculateBoardGeometry,
  getWinningLine,
  hitTestCell,
} from '../src/rendering/geometry.js';

describe('responsive board geometry', () => {
  it.each([240, 320, 520])('keeps nine square cells within a %spx canvas', (size) => {
    const geometry = calculateBoardGeometry(size);

    expect(geometry.size).toBe(size);
    expect(geometry.cells).toHaveLength(9);
    geometry.cells.forEach((cell) => {
      expect(cell.width).toBeCloseTo(cell.height);
      expect(cell.x).toBeGreaterThanOrEqual(geometry.padding);
      expect(cell.y).toBeGreaterThanOrEqual(geometry.padding);
      expect(cell.x + cell.width).toBeLessThanOrEqual(size - geometry.padding + 0.001);
      expect(cell.y + cell.height).toBeLessThanOrEqual(size - geometry.padding + 0.001);
    });
  });

  it('falls back to a safe canvas size for invalid input', () => {
    expect(calculateBoardGeometry(Number.NaN).size).toBe(320);
    expect(calculateBoardGeometry(-10).size).toBe(320);
  });

  it('maps every cell center to its index', () => {
    const geometry = calculateBoardGeometry(420);
    geometry.cells.forEach((cell) => {
      expect(hitTestCell(cell.centerX, cell.centerY, geometry)).toBe(cell.index);
    });
  });

  it('rejects gaps, outer padding, and invalid pointer coordinates', () => {
    const geometry = calculateBoardGeometry(420);
    const first = geometry.cells[0];

    expect(hitTestCell(0, 0, geometry)).toBeNull();
    expect(hitTestCell(first.x + first.width + (geometry.gap / 2), first.centerY, geometry)).toBeNull();
    expect(hitTestCell(Number.NaN, 40, geometry)).toBeNull();
  });
});

describe('winning line geometry', () => {
  const geometry = calculateBoardGeometry(420);

  it('connects horizontal winning-cell centers', () => {
    expect(getWinningLine([0, 1, 2], geometry)).toEqual({
      start: { x: geometry.cells[0].centerX, y: geometry.cells[0].centerY },
      end: { x: geometry.cells[2].centerX, y: geometry.cells[2].centerY },
    });
  });

  it('connects vertical winning-cell centers', () => {
    expect(getWinningLine([1, 4, 7], geometry)).toEqual({
      start: { x: geometry.cells[1].centerX, y: geometry.cells[1].centerY },
      end: { x: geometry.cells[7].centerX, y: geometry.cells[7].centerY },
    });
  });

  it('connects diagonal winning-cell centers', () => {
    expect(getWinningLine([2, 4, 6], geometry)).toEqual({
      start: { x: geometry.cells[2].centerX, y: geometry.cells[2].centerY },
      end: { x: geometry.cells[6].centerX, y: geometry.cells[6].centerY },
    });
  });

  it('returns null for an incomplete or invalid combination', () => {
    expect(getWinningLine([0, 1], geometry)).toBeNull();
    expect(getWinningLine([0, 1, 20], geometry)).toBeNull();
  });
});
