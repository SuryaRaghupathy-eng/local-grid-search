import { z } from "zod";

// Grid Point represents a single point in the grid overlay
export const gridPointSchema = z.object({
  id: z.string(),
  lat: z.number(),
  lng: z.number(),
  selected: z.boolean().default(true),
  row: z.number(),
  col: z.number(),
});

export type GridPoint = z.infer<typeof gridPointSchema>;

// Location represents a geographic location
export const locationSchema = z.object({
  address: z.string(),
  lat: z.number(),
  lng: z.number(),
});

export type Location = z.infer<typeof locationSchema>;

// Grid Configuration
export const gridConfigSchema = z.object({
  id: z.string(),
  centerLocation: locationSchema,
  gridSpacing: z.number(), // in miles or meters
  gridSpacingUnit: z.enum(["miles", "meters"]).default("miles"),
  gridSize: z.object({
    rows: z.number(),
    cols: z.number(),
  }),
  gridTemplate: z.enum(["7x7", "9x9", "custom"]).default("7x7"),
  keywords: z.array(z.string()).default([]),
  gridPoints: z.array(gridPointSchema).default([]),
  createdAt: z.string().optional(),
});

export const insertGridConfigSchema = gridConfigSchema.omit({ id: true, createdAt: true });

export type GridConfig = z.infer<typeof gridConfigSchema>;
export type InsertGridConfig = z.infer<typeof insertGridConfigSchema>;

// Geocoding request/response
export const geocodeRequestSchema = z.object({
  address: z.string().min(1, "Address is required"),
});

export const geocodeResponseSchema = locationSchema;

export type GeocodeRequest = z.infer<typeof geocodeRequestSchema>;
export type GeocodeResponse = z.infer<typeof geocodeResponseSchema>;
