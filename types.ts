export enum InventoryStatus {
  AVAILABLE = 'AVAILABLE', // Green
  WARNING = 'WARNING',     // Orange (Less than half available)
  FULL = 'FULL',           // Red (0 or negative available)
}

export interface DailyStats {
  date: string; // YYYY-MM-DD
  total: number;
  booked: number;
  partialBooked: number;
  available: number;
}

export interface VehicleModel {
  id: string;
  name: string; // e.g. "Hyundai i10"
  sipp: string;
  storeName: string; // Added store identification
  dailyInventory: Record<string, DailyStats>; // Keyed by date string
}

export interface VehicleGroup {
  id: string;
  name: string; // e.g. "Group A"
  models: VehicleModel[];
  isExpanded?: boolean;
}

export type ViewMode = 'week' | 'month';

export interface FilterState {
  storeId: string;
  vehicleGroupId: string;
  sippCode: string;
  modelName: string;
  dateRangeStart: string; // YYYY-MM-DD
  dateRangeEnd: string;   // YYYY-MM-DD
}