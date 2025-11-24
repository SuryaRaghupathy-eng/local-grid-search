import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import {
  geocodeRequestSchema,
  insertGridConfigSchema,
  type GeocodeResponse,
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Geocoding endpoint - converts address to coordinates
  app.post("/api/geocode", async (req, res) => {
    try {
      const { address } = geocodeRequestSchema.parse(req.body);

      // Use OpenStreetMap Nominatim for geocoding (free, no API key needed)
      const encodedAddress = encodeURIComponent(address);
      const nominatimUrl = `https://nominatim.openstreetmap.org/search?format=json&q=${encodedAddress}&limit=1`;

      const response = await fetch(nominatimUrl, {
        headers: {
          "User-Agent": "LocalSearchGrid/1.0",
        },
      });

      const data = await response.json();

      if (!data || data.length === 0) {
        return res.status(404).json({ error: "Location not found" });
      }

      const result = data[0];
      const geocodeResponse: GeocodeResponse = {
        address: result.display_name,
        lat: parseFloat(result.lat),
        lng: parseFloat(result.lon),
      };

      res.json(geocodeResponse);
    } catch (error) {
      console.error("Geocoding error:", error);
      res.status(400).json({ error: "Invalid request" });
    }
  });

  // Get all grid configurations
  app.get("/api/grids", async (req, res) => {
    try {
      const configs = await storage.getAllGridConfigs();
      res.json(configs);
    } catch (error) {
      console.error("Error fetching grid configs:", error);
      res.status(500).json({ error: "Failed to fetch grid configurations" });
    }
  });

  // Get a single grid configuration
  app.get("/api/grids/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const config = await storage.getGridConfig(id);

      if (!config) {
        return res.status(404).json({ error: "Grid configuration not found" });
      }

      res.json(config);
    } catch (error) {
      console.error("Error fetching grid config:", error);
      res.status(500).json({ error: "Failed to fetch grid configuration" });
    }
  });

  // Create a new grid configuration
  app.post("/api/grids", async (req, res) => {
    try {
      const configData = insertGridConfigSchema.parse(req.body);
      
      // Generate grid points if not provided
      if (!configData.gridPoints || configData.gridPoints.length === 0) {
        const { generateGridPoints } = await import("@shared/utils");
        configData.gridPoints = generateGridPoints(
          configData.centerLocation,
          configData.gridSpacing,
          configData.gridSpacingUnit,
          configData.gridSize
        );
      }
      
      const config = await storage.createGridConfig(configData);
      res.status(201).json(config);
    } catch (error) {
      console.error("Error creating grid config:", error);
      res.status(400).json({ error: "Invalid grid configuration data" });
    }
  });

  // Update a grid configuration
  app.patch("/api/grids/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const updates = insertGridConfigSchema.partial().parse(req.body);

      // Regenerate grid points if relevant fields changed
      if (
        updates.centerLocation ||
        updates.gridSpacing ||
        updates.gridSpacingUnit ||
        updates.gridSize
      ) {
        const existing = await storage.getGridConfig(id);
        if (existing) {
          const { generateGridPoints } = await import("@shared/utils");
          updates.gridPoints = generateGridPoints(
            updates.centerLocation || existing.centerLocation,
            updates.gridSpacing ?? existing.gridSpacing,
            updates.gridSpacingUnit || existing.gridSpacingUnit,
            updates.gridSize || existing.gridSize
          );
        }
      }

      const config = await storage.updateGridConfig(id, updates);

      if (!config) {
        return res.status(404).json({ error: "Grid configuration not found" });
      }

      res.json(config);
    } catch (error) {
      console.error("Error updating grid config:", error);
      res.status(400).json({ error: "Failed to update grid configuration" });
    }
  });

  // Delete a grid configuration
  app.delete("/api/grids/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteGridConfig(id);

      if (!deleted) {
        return res.status(404).json({ error: "Grid configuration not found" });
      }

      res.status(204).send();
    } catch (error) {
      console.error("Error deleting grid config:", error);
      res.status(500).json({ error: "Failed to delete grid configuration" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
