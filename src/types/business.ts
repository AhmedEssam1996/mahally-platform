export interface BusinessProduct {
  id: string;
  name: string;
  description: string;
  price?: number;
  priceLabel?: string;
  image: string;
  badge?: string;
}

export interface BusinessService {
  id: string;
  name: string;
  description: string;
  price?: number;
  priceLabel?: string;
}

export interface BusinessTestimonial {
  id: string;
  name: string;
  quote: string;
  detail?: string;
}

export interface BusinessConfig {
  id: string;
  name: string;
  slug: string;
  logo?: string;
  coverImage: string;
  description: string;
  category: string;
  phone?: string;
  whatsapp?: string;
  address?: string;
  mapsUrl?: string;
  workingHours?: string[];
  socialLinks?: {
    facebook?: string;
    instagram?: string;
  };
  theme: {
    primary: string;
    accent: string;
  };
  products?: BusinessProduct[];
  services?: BusinessService[];
  gallery?: string[];
  testimonials?: BusinessTestimonial[];
  about?: string;
  experience?: string;
  demoNotice?: string;
}
