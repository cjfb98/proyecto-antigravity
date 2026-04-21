import { clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs) {
  return twMerge(clsx(inputs))
}

export function generateInventoryNumber(currentIndex, year = new Date().getFullYear()) {
  const nextNumber = currentIndex + 1;
  const paddedNumber = String(nextNumber).padStart(4, '0');
  return `INST-${year}-${paddedNumber}`;
}

export function calculateDepreciation(cost, acquisitionDate, usefulLifeYears) {
  if (!usefulLifeYears || usefulLifeYears <= 0) return 0;
  
  const start = new Date(acquisitionDate);
  const now = new Date();
  
  const monthsDiff = (now.getFullYear() - start.getFullYear()) * 12 + (now.getMonth() - start.getMonth());
  
  if (monthsDiff <= 0) return 0;

  const totalMonthsLife = usefulLifeYears * 12;
  const monthlyDepreciation = cost / totalMonthsLife;
  
  let accumulated = monthlyDepreciation * monthsDiff;
  
  // No puede depreciarse más del costo total (valor de salvamento = 0 por simplicidad, o típicamente 10%)
  if (accumulated > cost) accumulated = cost;
  
  return accumulated;
}
