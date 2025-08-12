import { type DashboardSettings } from "@shared/schema";

// Storage interface for dashboard settings
export interface IStorage {
  getDashboardSettings(userId?: string): Promise<DashboardSettings | undefined>;
  saveDashboardSettings(settings: DashboardSettings, userId?: string): Promise<DashboardSettings>;
}

export class MemStorage implements IStorage {
  private dashboardSettings: Map<string, DashboardSettings>;

  constructor() {
    this.dashboardSettings = new Map();
  }

  async getDashboardSettings(userId: string = "default"): Promise<DashboardSettings | undefined> {
    return this.dashboardSettings.get(userId);
  }

  async saveDashboardSettings(settings: DashboardSettings, userId: string = "default"): Promise<DashboardSettings> {
    this.dashboardSettings.set(userId, settings);
    return settings;
  }
}

export const storage = new MemStorage();
