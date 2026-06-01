import type { Database } from './database';

// ── Raw DB rows ─────────────────────────────────────────────────
export type DbUser = Database['public']['Tables']['users']['Row'];
export type DbAddress = Database['public']['Tables']['addresses']['Row'];
export type DbShop = Database['public']['Tables']['shops']['Row'];
export type DbProduct = Database['public']['Tables']['products']['Row'];
export type DbCartItem = Database['public']['Tables']['cart_items']['Row'];
export type DbOrder = Database['public']['Tables']['orders']['Row'];
export type DbOrderItem = Database['public']['Tables']['order_items']['Row'];
export type DbDriver = Database['public']['Tables']['drivers']['Row'];

// ── Application models (with joins) ────────────────────────────
export interface Shop extends DbShop {
  products_count?: number;
}

export interface Product extends DbProduct {
  shop?: Pick<DbShop, 'id' | 'slug' | 'name' | 'logo_url' | 'cover_color'>;
}

export interface CartItemFull extends DbCartItem {
  product: Pick<DbProduct, 'id' | 'name' | 'price' | 'image_url' | 'stock'>;
  shop: Pick<DbShop, 'id' | 'slug' | 'name'>;
}

export interface OrderFull extends DbOrder {
  items: (DbOrderItem & { product: Pick<DbProduct, 'id' | 'name' | 'image_url'> })[];
  shop: Pick<DbShop, 'id' | 'name' | 'logo_url' | 'lat' | 'lng'>;
  driver?: DbDriver | null;
}

export interface UserProfile extends DbUser {
  email?: string;
  addresses?: DbAddress[];
}

// ── Local cart item (before auth) ──────────────────────────────
export interface LocalCartItem {
  id: string;               // local temp id
  productId: string;
  shopId: string;
  name: string;
  shopName: string;
  price: number;
  image: string;
  size: string;
  quantity: number;
}

// ── Delivery types ─────────────────────────────────────────────
export type ToulouseDistrict = 'Centre' | 'Proche' | 'Périphérie';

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
