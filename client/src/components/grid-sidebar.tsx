import { useState } from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { type Location, type GridPoint } from "@shared/schema";
import { MapPin, Search, Settings } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useCreateGridConfig } from "@/hooks/use-grid-config";

interface GridSidebarProps {
  centerLocation: Location | null;
  setCenterLocation: (location: Location | null) => void;
  gridSpacing: number;
  setGridSpacing: (spacing: number) => void;
  gridSpacingUnit: "miles" | "meters";
  setGridSpacingUnit: (unit: "miles" | "meters") => void;
  gridTemplate: "7x7" | "9x9" | "custom";
  setGridTemplate: (template: "7x7" | "9x9" | "custom") => void;
  customRows: number;
  setCustomRows: (rows: number) => void;
  customCols: number;
  setCustomCols: (cols: number) => void;
  keywords: string[];
  setKeywords: (keywords: string[]) => void;
  gridSize: { rows: number; cols: number };
  selectedPointsCount: number;
  totalPointsCount: number;
  gridPoints: GridPoint[];
  setGridPoints: (points: GridPoint[]) => void;
}

export function GridSidebar({
  centerLocation,
  setCenterLocation,
  gridSpacing,
  setGridSpacing,
  gridSpacingUnit,
  setGridSpacingUnit,
  gridTemplate,
  setGridTemplate,
  customRows,
  setCustomRows,
  customCols,
  setCustomCols,
  keywords,
  setKeywords,
  gridSize,
  selectedPointsCount,
  totalPointsCount,
  gridPoints,
  setGridPoints,
}: GridSidebarProps) {
  const { toast } = useToast();
  const [address, setAddress] = useState("");
  const [keywordInput, setKeywordInput] = useState("");

  const createGridMutation = useCreateGridConfig();

  const geocodeMutation = useMutation({
    mutationFn: async (searchAddress: string) => {
      const response = await apiRequest<Location>("POST", "/api/geocode", {
        address: searchAddress,
      });
      return response;
    },
    onSuccess: (data) => {
      setCenterLocation(data);
      toast({
        title: "Location found",
        description: `Centered map on ${data.address}`,
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Could not find location. Please try a different address.",
        variant: "destructive",
      });
    },
  });

  const handleGeocode = () => {
    if (!address.trim()) {
      toast({
        title: "Address required",
        description: "Please enter an address to search",
        variant: "destructive",
      });
      return;
    }
    geocodeMutation.mutate(address);
  };

  const handleAddKeyword = () => {
    const trimmed = keywordInput.trim();
    if (trimmed && !keywords.includes(trimmed)) {
      setKeywords([...keywords, trimmed]);
      setKeywordInput("");
    }
  };

  const handleRemoveKeyword = (keyword: string) => {
    setKeywords(keywords.filter((k) => k !== keyword));
  };

  const handleCreateReport = async () => {
    if (!centerLocation) {
      toast({
        title: "Location required",
        description: "Please set a center location first",
        variant: "destructive",
      });
      return;
    }

    try {
      await createGridMutation.mutateAsync({
        centerLocation,
        gridSpacing,
        gridSpacingUnit,
        gridSize,
        gridTemplate,
        keywords,
        gridPoints,
      });

      toast({
        title: "Success",
        description: "Grid configuration saved successfully!",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save grid configuration",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="h-full bg-card border-r border-border flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-border">
        <h1 className="text-lg font-medium text-foreground">Local Search Grid</h1>
        <p className="text-sm text-muted-foreground mt-1">Configure your grid analysis</p>
      </div>

      {/* Scrollable Content */}
      <ScrollArea className="flex-1">
        <div className="p-4">
          <Accordion
            type="multiple"
            defaultValue={["location", "criteria", "keywords"]}
            className="space-y-2"
          >
            {/* Location and Business Details */}
            <AccordionItem value="location" className="border rounded-md px-4">
              <AccordionTrigger className="hover:no-underline py-3">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-primary" />
                  <span className="font-medium text-sm">Location and Business Details</span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="pb-4">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="address" className="text-sm">
                      Address or Location
                    </Label>
                    <div className="flex gap-2">
                      <Input
                        id="address"
                        placeholder="Enter address or coordinates"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") handleGeocode();
                        }}
                        data-testid="input-address"
                        className="flex-1"
                      />
                      <Button
                        size="icon"
                        onClick={handleGeocode}
                        disabled={geocodeMutation.isPending}
                        data-testid="button-search-location"
                      >
                        <Search className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  {centerLocation && (
                    <div className="rounded-md bg-muted p-3 space-y-1" data-testid="container-current-location">
                      <p className="text-xs font-medium text-foreground">Current Location</p>
                      <p className="text-xs text-muted-foreground" data-testid="text-location-address">{centerLocation.address}</p>
                      <p className="text-xs font-mono text-muted-foreground" data-testid="text-location-coordinates">
                        {centerLocation.lat.toFixed(6)}, {centerLocation.lng.toFixed(6)}
                      </p>
                    </div>
                  )}
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* Map Criteria */}
            <AccordionItem value="criteria" className="border rounded-md px-4">
              <AccordionTrigger className="hover:no-underline py-3">
                <div className="flex items-center gap-2">
                  <Settings className="h-4 w-4 text-primary" />
                  <span className="font-medium text-sm">Map Criteria</span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="pb-4">
                <div className="space-y-4">
                  {/* Grid Points Selected */}
                  <div className="rounded-md bg-muted p-3" data-testid="container-grid-points-count">
                    <p className="text-xs font-medium text-foreground mb-1">
                      Grid points selected
                    </p>
                    <p className="text-sm font-mono text-foreground" data-testid="text-grid-points-count">
                      {selectedPointsCount}/{totalPointsCount}
                    </p>
                  </div>

                  {/* Distance Unit */}
                  <div className="space-y-2">
                    <Label className="text-sm">Distance between Grid Points</Label>
                    <div className="flex gap-2">
                      <Button
                        variant={gridSpacingUnit === "miles" ? "default" : "outline"}
                        size="sm"
                        onClick={() => setGridSpacingUnit("miles")}
                        data-testid="button-unit-miles"
                        className="flex-1"
                      >
                        Miles
                      </Button>
                      <Button
                        variant={gridSpacingUnit === "meters" ? "default" : "outline"}
                        size="sm"
                        onClick={() => setGridSpacingUnit("meters")}
                        data-testid="button-unit-meters"
                        className="flex-1"
                      >
                        Meters
                      </Button>
                    </div>
                  </div>

                  {/* Grid Point Spacing */}
                  <div className="space-y-2">
                    <Label htmlFor="spacing" className="text-sm">
                      Grid point spacing
                    </Label>
                    <Input
                      id="spacing"
                      type="number"
                      min="1"
                      value={gridSpacing}
                      onChange={(e) => setGridSpacing(Number(e.target.value))}
                      data-testid="input-grid-spacing"
                    />
                  </div>

                  {/* Grid Size Template */}
                  <div className="space-y-2">
                    <Label htmlFor="template" className="text-sm">
                      Grid size template
                    </Label>
                    <Select
                      value={gridTemplate}
                      onValueChange={(value: "7x7" | "9x9" | "custom") =>
                        setGridTemplate(value)
                      }
                    >
                      <SelectTrigger id="template" data-testid="select-grid-template">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="7x7">7x7</SelectItem>
                        <SelectItem value="9x9">9x9</SelectItem>
                        <SelectItem value="custom">Custom</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Custom Grid Size */}
                  {gridTemplate === "custom" && (
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-2">
                        <Label htmlFor="rows" className="text-sm">
                          Rows
                        </Label>
                        <Input
                          id="rows"
                          type="number"
                          min="1"
                          value={customRows}
                          onChange={(e) => setCustomRows(Number(e.target.value))}
                          data-testid="input-custom-rows"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="cols" className="text-sm">
                          Columns
                        </Label>
                        <Input
                          id="cols"
                          type="number"
                          min="1"
                          value={customCols}
                          onChange={(e) => setCustomCols(Number(e.target.value))}
                          data-testid="input-custom-cols"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* Keywords */}
            <AccordionItem value="keywords" className="border rounded-md px-4">
              <AccordionTrigger className="hover:no-underline py-3">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-sm">Keywords</span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="pb-4">
                <div className="space-y-3">
                  <div className="flex gap-2">
                    <Input
                      placeholder="Add keyword..."
                      value={keywordInput}
                      onChange={(e) => setKeywordInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleAddKeyword();
                      }}
                      data-testid="input-keyword"
                    />
                    <Button
                      size="sm"
                      onClick={handleAddKeyword}
                      data-testid="button-add-keyword"
                    >
                      Add
                    </Button>
                  </div>

                  {keywords.length > 0 && (
                    <div className="flex flex-wrap gap-2" data-testid="container-keywords">
                      {keywords.map((keyword) => (
                        <Badge
                          key={keyword}
                          variant="secondary"
                          className="cursor-pointer"
                          onClick={() => handleRemoveKeyword(keyword)}
                          data-testid={`badge-keyword-${keyword}`}
                        >
                          <span data-testid={`text-keyword-${keyword}`}>{keyword}</span> ×
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* General Settings */}
            <AccordionItem value="settings" className="border rounded-md px-4">
              <AccordionTrigger className="hover:no-underline py-3">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-sm">General Settings</span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="pb-4">
                <p className="text-sm text-muted-foreground">
                  Additional settings can be configured here.
                </p>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </ScrollArea>

      {/* Footer Actions */}
      <div className="p-4 border-t border-border space-y-2">
        <Button
          className="w-full"
          onClick={handleCreateReport}
          disabled={!centerLocation || createGridMutation.isPending}
          data-testid="button-create-report"
        >
          {createGridMutation.isPending ? "Saving..." : "Create Report"}
        </Button>
        <Button
          variant="outline"
          className="w-full"
          onClick={() => {
            setCenterLocation(null);
            setAddress("");
            setKeywords([]);
          }}
          data-testid="button-cancel"
        >
          Cancel
        </Button>
      </div>
    </div>
  );
}
