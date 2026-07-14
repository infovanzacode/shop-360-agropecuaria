export interface Product {
  id: number;
  name: string;
  description: string;
  price: number; // ARS
  category: string;
  image: string;
  variants: string[]; // ej: presentaciones / tallas
  available: boolean;
  featured: boolean;
  created_at: string;
}

export interface CartItem {
  id: number;
  name: string;
  price: number;
  image: string;
  variant: string | null;
  qty: number;
}

export const CATEGORIES = [
  "Semillas",
  "Fertilizantes",
  "Agroquímicos",
  "Herramientas",
  "Ganadería",
  "Riego",
] as const;

export type Category = (typeof CATEGORIES)[number];
