import { generatePathBetweenNodes, generateAllPaths, calculateDynamicPositions } from './generatePath';

describe('generatePath Utils', () => {
  describe('generatePathBetweenNodes', () => {
    it('generates correct bezier curve string between two points', () => {
      const from = { x: 80, y: 150 };
      const to = { x: 280, y: 80 };
      // going up (150 -> 80), isGoingDown is false
      // actualCurve = 40
      // midX = 180, midY = (150 + 80)/2 - 40 = 115 - 40 = 75
      const path = generatePathBetweenNodes(from, to, 40);
      expect(path).toBe('M 80 150 Q 180 75 280 80');
    });

    it('generates correct curve going down', () => {
      const from = { x: 280, y: 80 };
      const to = { x: 500, y: 180 };
      // going down (80 -> 180), isGoingDown is true
      // actualCurve = -40
      // midX = 390, midY = 130 - (-40) = 170
      const path = generatePathBetweenNodes(from, to, 40);
      expect(path).toBe('M 280 80 Q 390 170 500 180');
    });
  });

  describe('generateAllPaths', () => {
    it('returns an array of paths with length equal to positions.length - 1', () => {
      const positions = [
        { x: 80, y: 150 },
        { x: 280, y: 80 },
        { x: 500, y: 180 },
        { x: 700, y: 90 },
      ];
      const paths = generateAllPaths(positions, 50);
      expect(paths.length).toBe(3);
      // Path 1 (Up)
      expect(paths[0]).toBe('M 80 150 Q 180 65 280 80');
      // Path 2 (Down)
      expect(paths[1]).toBe('M 280 80 Q 390 180 500 180');
      // Path 3 (Up)
      expect(paths[2]).toBe('M 500 180 Q 600 85 700 90');
    });

    it('returns empty array if empty positions or 1 position', () => {
      expect(generateAllPaths([])).toEqual([]);
      expect(generateAllPaths([{ x: 10, y: 10 }])).toEqual([]);
    });
  });

  describe('calculateDynamicPositions', () => {
    it('calculates evenly distributed positions', () => {
      const totalNodes = 4;
      const positions = calculateDynamicPositions(totalNodes, 800, 80, 180, 80);
      
      expect(positions.length).toBe(4);
      // (800 - 160) = 640. step = 640 / 3 = 213.333
      expect(positions[0]).toEqual({ x: 80, y: 180 });
      expect(positions[1].x).toBeCloseTo(80 + 213.333);
      expect(positions[1].y).toBe(80);
      expect(positions[2].x).toBeCloseTo(80 + 213.333 * 2);
      expect(positions[2].y).toBe(180);
      expect(positions[3].x).toBeCloseTo(720);
      expect(positions[3].y).toBe(80);
    });
  });
});
