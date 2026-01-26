import { DailyStats, InventoryStatus } from "./types";

export const formatDate = (date: Date): string => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export const getDatesInRange = (startDate: Date, days: number): Date[] => {
  const dates: Date[] = [];
  const current = new Date(startDate);
  for (let i = 0; i < days; i++) {
    dates.push(new Date(current));
    current.setDate(current.getDate() + 1);
  }
  return dates;
};

export const getWeekStart = (date: Date): Date => {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1); // Adjust when day is sunday
  return new Date(d.setDate(diff));
};

export const getMonthStart = (date: Date): Date => {
  return new Date(date.getFullYear(), date.getMonth(), 1);
};

export const getMonthEnd = (date: Date): Date => {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0);
};

export const getStatusColor = (available: number, total: number): string => {
  if (available <= 0) return 'bg-red-400 text-white border-red-500'; // Red: Full/Overbooked
  
  const ratio = total > 0 ? available / total : 0;
  
  // PRD Logic Interpretation:
  // Red: Available <= 0
  // Green: "Sufficient" (Less than half booked => Available > 50%)
  // Orange: "Half booked" (Available between 0 and 50%)
  
  if (ratio < 0.5) return 'bg-orange-300 text-orange-900 border-orange-400'; 
  return 'bg-green-300 text-green-900 border-green-400';
};

// Mock Data Generator
export const generateMockInventory = (dateStr: string): DailyStats => {
  const total = Math.floor(Math.random() * 15) + 5; // 5 to 20 cars
  
  // Randomly generate booked count (0 to total)
  const booked = Math.floor(Math.random() * (total + 1)); 
  
  // Partial booked must be a subset of booked (logical constraint)
  const partialBooked = Math.floor(Math.random() * (Math.min(booked, 5) + 1));
  
  const available = total - booked; 

  return {
    date: dateStr,
    total,
    booked,
    partialBooked,
    available
  };
};