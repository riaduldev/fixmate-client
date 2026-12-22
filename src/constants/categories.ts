import {
  AirVent,
  Laptop,
  PlugZap,
  Refrigerator,
  Smartphone,
  Tv,
  WashingMachine,
  type LucideIcon,
} from "lucide-react";

/**
 * The only category values the backend understands.
 * The label is used verbatim as the service document's `category` value
 * and as the ?category= query param, so these strings must not change
 * without updating the seeded service documents too.
 */
export interface Category {
  label: string;
  icon: LucideIcon;
}

export const CATEGORIES: Category[] = [
  { label: "Smartphone", icon: Smartphone },
  { label: "Laptop & PC", icon: Laptop },
  { label: "Air Conditioner", icon: AirVent },
  { label: "Refrigerator", icon: Refrigerator },
  { label: "TV", icon: Tv },
  { label: "Washing Machine", icon: WashingMachine },
  { label: "Electrical", icon: PlugZap },
];
