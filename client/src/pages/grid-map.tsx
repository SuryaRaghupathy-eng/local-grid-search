import { useState, useMemo } from "react";
import { MapView } from "@/components/map-view";
import { GridSidebar } from "@/components/grid-sidebar";
import { type Location, type GridPoint } from "@shared/schema";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function GridMapPage() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [centerLocation, setCenterLocation] = useState<Location | null>(null);
  const [gridSpacing, setGridSpacing] = useState(5);
  const [gridSpacingUnit, setGridSpacingUnit] = useState<"miles" | "meters">("miles");
  const [gridTemplate, setGridTemplate] = useState<"7x7" | "9x9" | "custom">("7x7");
  const [customRows, setCustomRows] = useState(7);
  const [customCols, setCustomCols] = useState(7);
  const [keywords, setKeywords] = useState<string[]>([]);
  const [gridPoints, setGridPoints] = useState<GridPoint[]>([]);

  const gridSize = useMemo(() => {
    if (gridTemplate === "custom") {
      return { rows: customRows, cols: customCols };
    }
    const size = parseInt(gridTemplate.split("x")[0]);
    return { rows: size, cols: size };
  }, [gridTemplate, customRows, customCols]);

  const selectedPointsCount = useMemo(() => {
    return gridPoints.filter((p) => p.selected).length;
  }, [gridPoints]);

  const toggleGridPoint = (pointId: string) => {
    setGridPoints((points) =>
      points.map((p) => (p.id === pointId ? { ...p, selected: !p.selected } : p))
    );
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background">
      {/* Sidebar */}
      <div
        className={`flex-shrink-0 transition-all duration-300 ${
          sidebarCollapsed ? "w-0" : "w-[360px]"
        }`}
      >
        {!sidebarCollapsed && (
          <GridSidebar
            centerLocation={centerLocation}
            setCenterLocation={setCenterLocation}
            gridSpacing={gridSpacing}
            setGridSpacing={setGridSpacing}
            gridSpacingUnit={gridSpacingUnit}
            setGridSpacingUnit={setGridSpacingUnit}
            gridTemplate={gridTemplate}
            setGridTemplate={setGridTemplate}
            customRows={customRows}
            setCustomRows={setCustomRows}
            customCols={customCols}
            setCustomCols={setCustomCols}
            keywords={keywords}
            setKeywords={setKeywords}
            gridSize={gridSize}
            selectedPointsCount={selectedPointsCount}
            totalPointsCount={gridPoints.length}
            gridPoints={gridPoints}
            setGridPoints={setGridPoints}
          />
        )}
      </div>

      {/* Sidebar Toggle Button */}
      <Button
        variant="secondary"
        size="icon"
        className="absolute left-0 top-1/2 z-[1000] -translate-y-1/2 rounded-r-md rounded-l-none shadow-lg"
        onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
        data-testid="button-toggle-sidebar"
      >
        {sidebarCollapsed ? (
          <ChevronRight className="h-5 w-5" />
        ) : (
          <ChevronLeft className="h-5 w-5" />
        )}
      </Button>

      {/* Map View */}
      <div className="flex-1 relative">
        <MapView
          centerLocation={centerLocation}
          gridSpacing={gridSpacing}
          gridSpacingUnit={gridSpacingUnit}
          gridSize={gridSize}
          gridPoints={gridPoints}
          setGridPoints={setGridPoints}
          toggleGridPoint={toggleGridPoint}
        />
      </div>
    </div>
  );
}
