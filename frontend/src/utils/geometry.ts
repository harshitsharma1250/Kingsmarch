import type { Point } from '../types';

export const pts = (poly: Point[]) => poly.map((p) => p.join(',')).join(' ');

// Smooth a polyline through quadratic curves between segment midpoints.
export function smoothPath(points: Point[]): string {
  if (points.length < 3) return `M${points.map((p) => p.join(' ')).join(' L')}`;
  const mid = (a: Point, b: Point) => `${(a[0] + b[0]) / 2} ${(a[1] + b[1]) / 2}`;
  let d = `M${points[0].join(' ')} L${mid(points[0], points[1])}`;
  for (let i = 1; i < points.length - 1; i++) {
    d += ` Q${points[i].join(' ')} ${mid(points[i], points[i + 1])}`;
  }
  return `${d} L${points[points.length - 1].join(' ')}`;
}
