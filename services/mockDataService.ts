import { VehicleGroup, VehicleModel, DailyStats } from "../types";
import { formatDate, generateMockInventory } from "../utils";

const MODEL_NAMES = [
  "Hyundai i10", "Hyundai i20", "Hyundai i30", 
  "Kia Picanto", "Ford Explorer", "Toyota Land Cruiser", 
  "Honda Civic Coupe", "Nissan Versa"
];

const STORE_NAMES = ["Shinjuku Store", "Asakusa Store", "Narita Airport"];
const GROUP_NAMES = ["Group A (Economy)", "Group B (Compact)", "Group C (SUV)", "Premium"];

export const fetchVehicleData = (startDate: Date, daysToCheck: number): VehicleGroup[] => {
  // Generate a range of dates string keys
  const dates: string[] = [];
  const current = new Date(startDate);
  // Buffer mock data generation for +/- 60 days to allow scrolling
  const bufferStart = new Date(current);
  bufferStart.setDate(bufferStart.getDate() - 30);
  
  for (let i = 0; i < daysToCheck + 60; i++) {
    dates.push(formatDate(bufferStart));
    bufferStart.setDate(bufferStart.getDate() + 1);
  }

  return GROUP_NAMES.map((gName, gIndex) => {
    // Generate 1-3 vehicles per group, potentially assigning them to different stores
    const groupModels: VehicleModel[] = [];
    
    // Select a subset of models for this group
    const baseModels = MODEL_NAMES.slice(gIndex * 2, (gIndex * 2) + 2);

    baseModels.forEach((mName, mIndex) => {
      // For demonstration, create this model in 1 or 2 random stores
      const numStores = Math.floor(Math.random() * 2) + 1; 
      
      for(let s = 0; s < numStores; s++) {
         const dailyInventory: Record<string, DailyStats> = {};
         dates.forEach(d => {
           dailyInventory[d] = generateMockInventory(d);
         });

         groupModels.push({
            id: `m-${gIndex}-${mIndex}-${s}`,
            name: mName,
            sipp: `MBMN`,
            storeName: STORE_NAMES[s % STORE_NAMES.length],
            dailyInventory
         });
      }
    });

    return {
      id: `g-${gIndex}`,
      name: gName,
      isExpanded: true,
      models: groupModels
    };
  });
};