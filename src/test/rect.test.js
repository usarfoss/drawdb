import { describe, it, expect } from 'vitest';
import { calculateRelativePosition, getCenterPoint } from '../utils/rect';

describe('rect utilities', () => {
  describe('getCenterPoint', () => {
    it('should calculate center point of a rectangle', () => {
      const rect = { x: 0, y: 0, width: 100, height: 100 };
      const center = getCenterPoint(rect);
      expect(center).toEqual({ x: 50, y: 50 });
    });
  });

  describe('calculateRelativePosition', () => {
    it('should calculate position relative to container', () => {
      const point = { x: 150, y: 150 };
      const container = { x: 50, y: 50, width: 200, height: 200 };
      const relative = calculateRelativePosition(point, container);
      expect(relative).toEqual({ x: 100, y: 100 });
    });
  });
});