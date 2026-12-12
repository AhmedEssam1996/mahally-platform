import type { BusinessConfig } from "@/types/business";
import clothingStore from "./clothing-store";
import furnitureStore from "./furniture-store";
import maintenanceCenter from "./maintenance-center";

export const businesses: BusinessConfig[] = [
  clothingStore,
  furnitureStore,
  maintenanceCenter,
];

export function getBusinessBySlug(slug: string): BusinessConfig | undefined {
  return businesses.find((business) => business.slug === slug);
}
