import { type GridConfig, type InsertGridConfig } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getGridConfig(id: string): Promise<GridConfig | undefined>;
  getAllGridConfigs(): Promise<GridConfig[]>;
  createGridConfig(config: InsertGridConfig): Promise<GridConfig>;
  updateGridConfig(id: string, config: Partial<InsertGridConfig>): Promise<GridConfig | undefined>;
  deleteGridConfig(id: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private gridConfigs: Map<string, GridConfig>;

  constructor() {
    this.gridConfigs = new Map();
  }

  async getGridConfig(id: string): Promise<GridConfig | undefined> {
    return this.gridConfigs.get(id);
  }

  async getAllGridConfigs(): Promise<GridConfig[]> {
    return Array.from(this.gridConfigs.values());
  }

  async createGridConfig(insertConfig: InsertGridConfig): Promise<GridConfig> {
    const id = randomUUID();
    const config: GridConfig = {
      ...insertConfig,
      id,
      createdAt: new Date().toISOString(),
    };
    this.gridConfigs.set(id, config);
    return config;
  }

  async updateGridConfig(
    id: string,
    updates: Partial<InsertGridConfig>
  ): Promise<GridConfig | undefined> {
    const existing = this.gridConfigs.get(id);
    if (!existing) return undefined;

    const updated: GridConfig = {
      ...existing,
      ...updates,
    };
    this.gridConfigs.set(id, updated);
    return updated;
  }

  async deleteGridConfig(id: string): Promise<boolean> {
    return this.gridConfigs.delete(id);
  }
}

export const storage = new MemStorage();
