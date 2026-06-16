export interface NodePosition {
  x: number;
  y: number;
}

/**
 * Sinh path cong (quadratic bezier) giữa 2 điểm, dùng cho đường dotted nối node.
 * curveOffset: độ "cong" của đường, dương = cong lên, âm = cong xuống.
 */
export function generatePathBetweenNodes(
  from: NodePosition,
  to: NodePosition,
  curveOffset: number = 40
): string {
  const midX = (from.x + to.x) / 2;
  // Để tự nhiên, nếu node chẵn (cao) đi sang node lẻ (thấp) hoặc ngược lại, 
  // độ cong thường được bù trừ.
  const isGoingDown = to.y > from.y;
  const actualCurve = isGoingDown ? -curveOffset : curveOffset;
  const midY = (from.y + to.y) / 2 - actualCurve;

  return `M ${from.x} ${from.y} Q ${midX} ${midY} ${to.x} ${to.y}`;
}

/**
 * Sinh toàn bộ danh sách path cho mảng node positions theo thứ tự stages.
 */
export function generateAllPaths(
  positions: NodePosition[],
  curveOffset: number = 40
): string[] {
  const paths: string[] = [];
  for (let i = 0; i < positions.length - 1; i++) {
    paths.push(
      generatePathBetweenNodes(positions[i], positions[i + 1], curveOffset)
    );
  }
  return paths;
}

/**
 * Tính toán vị trí x, y động cho danh sách các nodes để không phải hardcode.
 * 
 * @param totalNodes Tổng số node (stages)
 * @param containerWidth Chiều rộng của SVG viewBox (ví dụ: 800)
 * @param upperY Mức Y của node phía trên (ví dụ: 80)
 * @param lowerY Mức Y của node phía dưới (ví dụ: 180)
 * @param paddingX Padding 2 bên cạnh trái phải của viewBox
 */
export function calculateDynamicPositions(
  totalNodes: number,
  containerWidth: number = 800,
  upperY: number = 80,
  lowerY: number = 180,
  paddingX: number = 80
): NodePosition[] {
  if (totalNodes <= 0) return [];
  if (totalNodes === 1) {
    return [{ x: containerWidth / 2, y: (upperY + lowerY) / 2 }];
  }

  const positions: NodePosition[] = [];
  const availableWidth = containerWidth - paddingX * 2;
  const stepX = availableWidth / (totalNodes - 1);

  for (let i = 0; i < totalNodes; i++) {
    const x = paddingX + i * stepX;
    // Đảo luân phiên cao thấp (ví dụ: node đầu thấp, node hai cao...)
    // Ở đây i chẵn = thấp (lowerY), i lẻ = cao (upperY) 
    // Giống bản gốc 4 node: {x:80, y:150}, {x:280, y:80}, {x:500, y:180}, {x:700, y:90}
    const y = i % 2 === 0 ? lowerY : upperY;
    
    positions.push({ x, y });
  }

  return positions;
}
