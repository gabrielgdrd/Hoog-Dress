export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          firstname: string;
          lastname: string;
          phone: string | null;
          avatar_url: string | null;
          loyalty_points: number;
          total_orders: number;
          role: 'customer' | 'vendor' | 'driver' | 'admin';
          created_at: string;
        };
        Insert: {
          id: string;
          firstname: string;
          lastname: string;
          phone?: string | null;
          avatar_url?: string | null;
          loyalty_points?: number;
          total_orders?: number;
          role?: 'customer' | 'vendor' | 'driver' | 'admin';
          created_at?: string;
        };
        Update: {
          id?: string;
          firstname?: string;
          lastname?: string;
          phone?: string | null;
          avatar_url?: string | null;
          loyalty_points?: number;
          total_orders?: number;
          role?: 'customer' | 'vendor' | 'driver' | 'admin';
        };
        Relationships: [];
      };
      addresses: {
        Row: {
          id: string;
          user_id: string;
          label: string;
          type: 'home' | 'work' | 'other';
          street: string;
          complement: string | null;
          city: string;
          postal_code: string;
          country: string;
          is_default: boolean;
          district: string | null;
          lat: number | null;
          lng: number | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          label: string;
          type: 'home' | 'work' | 'other';
          street: string;
          complement?: string | null;
          city: string;
          postal_code: string;
          country: string;
          is_default?: boolean;
          district?: string | null;
          lat?: number | null;
          lng?: number | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          label?: string;
          type?: 'home' | 'work' | 'other';
          street?: string;
          complement?: string | null;
          city?: string;
          postal_code?: string;
          country?: string;
          is_default?: boolean;
          district?: string | null;
          lat?: number | null;
          lng?: number | null;
        };
        Relationships: [];
      };
      shops: {
        Row: {
          id: string;
          slug: string;
          name: string;
          description: string | null;
          logo_url: string | null;
          banner_url: string | null;
          cover_color: string;
          address: string | null;
          city: string;
          postal_code: string | null;
          lat: number | null;
          lng: number | null;
          district: string | null;
          rating: number;
          review_count: number;
          delivery_min: number;
          delivery_max: number;
          min_order: number;
          is_active: boolean;
          is_verified: boolean;
          is_featured: boolean;
          owner_id: string | null;
          categories: string[];
          created_at: string;
        };
        Insert: {
          id?: string;
          slug: string;
          name: string;
          description?: string | null;
          logo_url?: string | null;
          banner_url?: string | null;
          cover_color: string;
          address?: string | null;
          city: string;
          postal_code?: string | null;
          lat?: number | null;
          lng?: number | null;
          district?: string | null;
          rating?: number;
          review_count?: number;
          delivery_min?: number;
          delivery_max?: number;
          min_order?: number;
          is_active?: boolean;
          is_verified?: boolean;
          is_featured?: boolean;
          owner_id?: string | null;
          categories?: string[];
          created_at?: string;
        };
        Update: {
          id?: string;
          slug?: string;
          name?: string;
          description?: string | null;
          logo_url?: string | null;
          banner_url?: string | null;
          cover_color?: string;
          address?: string | null;
          city?: string;
          postal_code?: string | null;
          lat?: number | null;
          lng?: number | null;
          district?: string | null;
          rating?: number;
          review_count?: number;
          delivery_min?: number;
          delivery_max?: number;
          min_order?: number;
          is_active?: boolean;
          is_verified?: boolean;
          is_featured?: boolean;
          owner_id?: string | null;
          categories?: string[];
        };
        Relationships: [];
      };
      products: {
        Row: {
          id: string;
          shop_id: string;
          name: string;
          description: string | null;
          category: string;
          price: number;
          original_price: number | null;
          stock: number;
          image_url: string;
          sizes: string[];
          is_active: boolean;
          is_featured: boolean;
          is_trending: boolean;
          is_top_seller: boolean;
          is_new_arrival: boolean;
          views_today: number;
          purchases_today: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          shop_id: string;
          name: string;
          description?: string | null;
          category: string;
          price: number;
          original_price?: number | null;
          stock: number;
          image_url: string;
          sizes: string[];
          is_active?: boolean;
          is_featured?: boolean;
          is_trending?: boolean;
          is_top_seller?: boolean;
          is_new_arrival?: boolean;
          views_today?: number;
          purchases_today?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          shop_id?: string;
          name?: string;
          description?: string | null;
          category?: string;
          price?: number;
          original_price?: number | null;
          stock?: number;
          image_url?: string;
          sizes?: string[];
          is_active?: boolean;
          is_featured?: boolean;
          is_trending?: boolean;
          is_top_seller?: boolean;
          is_new_arrival?: boolean;
          views_today?: number;
          purchases_today?: number;
        };
        Relationships: [];
      };
      cart_items: {
        Row: {
          id: string;
          user_id: string;
          product_id: string;
          shop_id: string;
          quantity: number;
          size: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          product_id: string;
          shop_id: string;
          quantity?: number;
          size: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          product_id?: string;
          shop_id?: string;
          quantity?: number;
          size?: string;
        };
        Relationships: [];
      };
      orders: {
        Row: {
          id: string;
          user_id: string;
          shop_id: string;
          total: number;
          subtotal: number;
          delivery_fee: number;
          status: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'picked_up' | 'delivered' | 'cancelled';
          delivery_address: Json;
          validation_code: string;
          driver_id: string | null;
          estimated_delivery: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          shop_id: string;
          total: number;
          subtotal: number;
          delivery_fee: number;
          status?: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'picked_up' | 'delivered' | 'cancelled';
          delivery_address: Json;
          validation_code: string;
          driver_id?: string | null;
          estimated_delivery?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          shop_id?: string;
          total?: number;
          subtotal?: number;
          delivery_fee?: number;
          status?: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'picked_up' | 'delivered' | 'cancelled';
          delivery_address?: Json;
          validation_code?: string;
          driver_id?: string | null;
          estimated_delivery?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      order_items: {
        Row: {
          id: string;
          order_id: string;
          product_id: string;
          product_name: string;
          product_image: string | null;
          quantity: number;
          size: string;
          price: number;
        };
        Insert: {
          id?: string;
          order_id: string;
          product_id: string;
          product_name: string;
          product_image?: string | null;
          quantity: number;
          size: string;
          price: number;
        };
        Update: {
          id?: string;
          order_id?: string;
          product_id?: string;
          product_name?: string;
          product_image?: string | null;
          quantity?: number;
          size?: string;
          price?: number;
        };
        Relationships: [];
      };
      drivers: {
        Row: {
          id: string;
          firstname: string;
          lastname: string;
          phone: string | null;
          avatar_url: string | null;
          is_online: boolean;
          vehicle_type: string;
          rating: number;
          total_deliveries: number;
          current_lat: number | null;
          current_lng: number | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          firstname: string;
          lastname: string;
          phone?: string | null;
          avatar_url?: string | null;
          is_online?: boolean;
          vehicle_type: string;
          rating?: number;
          total_deliveries?: number;
          current_lat?: number | null;
          current_lng?: number | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          firstname?: string;
          lastname?: string;
          phone?: string | null;
          avatar_url?: string | null;
          is_online?: boolean;
          vehicle_type?: string;
          rating?: number;
          total_deliveries?: number;
          current_lat?: number | null;
          current_lng?: number | null;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      increment_product_views: {
        Args: { product_id: string };
        Returns: undefined;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
