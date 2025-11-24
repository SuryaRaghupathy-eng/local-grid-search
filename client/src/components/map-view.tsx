import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Circle, Polyline, Tooltip, useMap } from "react-leaflet";
import type { Location, GridPoint } from "@shared/schema";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// Fix for default marker icons in Leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

interface MapViewProps {
  centerLocation: Location | null;
  gridSpacing: number;
  gridSpacingUnit: "miles" | "meters";
  gridSize: { rows: number; cols: number };
  gridPoints: GridPoint[];
  setGridPoints: (points: GridPoint[]) => void;
  toggleGridPoint: (pointId: string) => void;
}

function MapController({
  centerLocation,
  gridSpacing,
  gridSpacingUnit,
  gridSize,
  setGridPoints,
}: {
  centerLocation: Location | null;
  gridSpacing: number;
  gridSpacingUnit: "miles" | "meters";
  gridSize: { rows: number; cols: number };
  setGridPoints: (points: GridPoint[]) => void;
}) {
  const map = useMap();

  useEffect(() => {
    if (centerLocation) {
      map.setView([centerLocation.lat, centerLocation.lng], 12);
    }
  }, [centerLocation, map]);

  useEffect(() => {
    if (!centerLocation) return;

    // Use shared grid generation utility
    import("@shared/utils").then(({ generateGridPoints }) => {
      const points = generateGridPoints(
        centerLocation,
        gridSpacing,
        gridSpacingUnit,
        gridSize
      );
      setGridPoints(points);
    });
  }, [centerLocation, gridSpacing, gridSpacingUnit, gridSize, setGridPoints]);

  return null;
}

export function MapView({
  centerLocation,
  gridSpacing,
  gridSpacingUnit,
  gridSize,
  gridPoints,
  setGridPoints,
  toggleGridPoint,
}: MapViewProps) {
  const defaultCenter: [number, number] = [51.505, -0.09]; // London default

  // Calculate grid lines
  const gridLines = [];
  if (gridPoints.length > 0) {
    const { rows, cols } = gridSize;

    // Horizontal lines
    for (let row = 0; row < rows; row++) {
      const rowPoints = gridPoints.filter((p) => p.row === row);
      if (rowPoints.length > 0) {
        const positions: [number, number][] = rowPoints.map((p) => [p.lat, p.lng]);
        gridLines.push({ id: `h-${row}`, positions });
      }
    }

    // Vertical lines
    for (let col = 0; col < cols; col++) {
      const colPoints = gridPoints.filter((p) => p.col === col);
      if (colPoints.length > 0) {
        const positions: [number, number][] = colPoints.map((p) => [p.lat, p.lng]);
        gridLines.push({ id: `v-${col}`, positions });
      }
    }
  }

  return (
    <MapContainer
      center={defaultCenter}
      zoom={13}
      style={{ height: "100%", width: "100%" }}
      zoomControl={true}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      <MapController
        centerLocation={centerLocation}
        gridSpacing={gridSpacing}
        gridSpacingUnit={gridSpacingUnit}
        gridSize={gridSize}
        setGridPoints={setGridPoints}
      />

      {/* Grid Lines */}
      {gridLines.map((line) => (
        <Polyline
          key={line.id}
          positions={line.positions}
          color="#1976d2"
          weight={1}
          opacity={0.4}
        />
      ))}

      {/* Grid Points */}
      {gridPoints.map((point) => (
        <Circle
          key={point.id}
          center={[point.lat, point.lng]}
          radius={50}
          pathOptions={{
            fillColor: point.selected ? "#1976d2" : "#dc2626",
            fillOpacity: point.selected ? 0.7 : 0.5,
            color: point.selected ? "#1565c0" : "#b91c1c",
            weight: 2,
          }}
          eventHandlers={{
            click: () => toggleGridPoint(point.id),
          }}
          data-testid={`circle-grid-point-${point.id}`}
        >
          <Tooltip>
            <div className="text-xs font-mono" data-testid={`tooltip-grid-point-${point.id}`}>
              <div data-testid={`text-lat-${point.id}`}>
                Lat: {point.lat.toFixed(6)}
              </div>
              <div data-testid={`text-lng-${point.id}`}>
                Lng: {point.lng.toFixed(6)}
              </div>
              <div className="mt-1 text-muted-foreground">
                Click to {point.selected ? "deselect" : "select"}
              </div>
            </div>
          </Tooltip>
        </Circle>
      ))}
    </MapContainer>
  );
}
