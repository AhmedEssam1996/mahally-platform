export interface PricingPlan {
  id: string;
  name: string;
  description: string;
  price: number;
  period?: string;
  featured?: boolean;
  features: string[];
  cta: string;
}
