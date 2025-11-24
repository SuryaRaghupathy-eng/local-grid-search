import { type GridPoint, type Location } from "./schema";

/**
 * Generate grid points based on center location, spacing, and grid size
 */
export function generateGridPoints(
  centerLocation: Location,
  gridSpacing: number,
  gridSpacingUnit: "miles" | "meters",
  gridSize: { rows: number; cols: number }
): GridPoint[] {
  const points: GridPoint[] = [];
  const { rows, cols } = gridSize;

  // Convert spacing to degrees (approximate)
  const metersPerDegree = 111320; // at equator
  const spacingInMeters =
    gridSpacingUnit === "miles" ? gridSpacing * 1609.34 : gridSpacing;
  const degreeSpacing = spacingInMeters / metersPerDegree;

  const startRow = -Math.floor(rows / 2);
  const startCol = -Math.floor(cols / 2);

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const lat = centerLocation.lat + (startRow + row) * degreeSpacing;
      const lng = centerLocation.lng + (startCol + col) * degreeSpacing;
      points.push({
        id: `${row}-${col}`,
        lat,
        lng,
        selected: true,
        row,
        col,
      });
    }
  }

  return points;
}
