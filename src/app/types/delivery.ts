export type ToulouseDistrict = "Centre" | "Proche" | "Périphérie";

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface DeliveryEstimate {
  minMinutes: number;
  maxMinutes: number;
  distanceKm: number;
  district: ToulouseDistrict;
  shopDistrict: ToulouseDistrict;
  trafficFactor: number;
}

export interface ShopLocation {
  shopId: string;
  name: string;
  address: string;
  coordinates: Coordinates;
  district: ToulouseDistrict;
}

export interface CourierStatus {
  name: string;
  currentLocation: Coordinates;
  targetLocation: Coordinates;
  estimatedArrival: Date;
  distanceRemaining: number;
}

export interface DeliveryAddress {
  street: string;
  postalCode: string;
  city: string;
  coordinates?: Coordinates;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  image: string;
  sizes: string[];
  category: string;
  shopId: string;
  inStock: number;
  trending?: boolean;
  newArrival?: boolean;
  topSeller?: boolean;
  viewsToday?: number;
  purchasesToday?: number;
}

export interface Shop {
  id: string;
  name: string;
  logo?: string;
  coverColor: string;
  rating: number;
  reviewCount: number;
  deliveryMin: number;
  deliveryMax: number;
  minOrder: number;
  categories: string[];
  isBest?: boolean;
  coordinates: Coordinates;
  district: ToulouseDistrict;
  address: string;
}
