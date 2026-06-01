import { supabase } from '../../lib/supabase';
import type { Product } from '../types/models';
import type { Database } from '../types/database';

const SHOP_SELECT = '*, shop:shops(id,slug,name,logo_url,cover_color)';

export const productsService = {
  async getProductsByShop(shopId: string): Promise<Product[]> {
    const { data, error } = await supabase
      .from('products')
      .select(SHOP_SELECT)
      .eq('shop_id', shopId)
      .eq('is_active', true)
      .order('is_featured', { ascending: false })
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data ?? []) as unknown as Product[];
  },

  async getProductById(id: string): Promise<Product | null> {
    const { data, error } = await supabase
      .from('products')
      .select(SHOP_SELECT)
      .eq('id', id)
      .single();
    if (error) return null;
    return data as unknown as Product;
  },

  async getFeaturedProducts(limit = 20): Promise<Product[]> {
    const { data, error } = await supabase
      .from('products')
      .select(SHOP_SELECT)
      .eq('is_active', true)
      .eq('is_featured', true)
      .order('created_at', { ascending: false })
      .limit(limit);
    if (error) throw error;
    return (data ?? []) as unknown as Product[];
  },

  async getTrendingProducts(limit = 20): Promise<Product[]> {
    const { data, error } = await supabase
      .from('products')
      .select(SHOP_SELECT)
      .eq('is_active', true)
      .eq('is_trending', true)
      .order('views_today', { ascending: false })
      .limit(limit);
    if (error) throw error;
    return (data ?? []) as unknown as Product[];
  },

  async getNewArrivals(limit = 20): Promise<Product[]> {
    const { data, error } = await supabase
      .from('products')
      .select(SHOP_SELECT)
      .eq('is_active', true)
      .eq('is_new_arrival', true)
      .order('created_at', { ascending: false })
      .limit(limit);
    if (error) throw error;
    return (data ?? []) as unknown as Product[];
  },

  async getTopSellers(limit = 20): Promise<Product[]> {
    const { data, error } = await supabase
      .from('products')
      .select(SHOP_SELECT)
      .eq('is_active', true)
      .eq('is_top_seller', true)
      .order('purchases_today', { ascending: false })
      .limit(limit);
    if (error) throw error;
    return (data ?? []) as unknown as Product[];
  },

  async searchProducts(query: string, shopId?: string): Promise<Product[]> {
    let q = supabase
      .from('products')
      .select(SHOP_SELECT)
      .eq('is_active', true)
      .or(`name.ilike.%${query}%,description.ilike.%${query}%,category.ilike.%${query}%`);
    if (shopId) q = q.eq('shop_id', shopId);
    const { data, error } = await q.order('is_featured', { ascending: false }).limit(40);
    if (error) throw error;
    return (data ?? []) as unknown as Product[];
  },

  async getProductsByCategory(category: string, shopId?: string): Promise<Product[]> {
    let q = supabase
      .from('products')
      .select(SHOP_SELECT)
      .eq('is_active', true)
      .eq('category', category);
    if (shopId) q = q.eq('shop_id', shopId);
    const { data, error } = await q.order('is_featured', { ascending: false });
    if (error) throw error;
    return (data ?? []) as unknown as Product[];
  },

  async incrementViews(productId: string): Promise<void> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase.rpc as any)('increment_product_views', { product_id: productId });
  },

  /** Vendor: all products for a shop (including inactive) */
  async getVendorProducts(shopId: string): Promise<Product[]> {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('shop_id', shopId)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data ?? []) as Product[];
  },

  async createProduct(product: Database['public']['Tables']['products']['Insert']) {
    const { data, error } = await supabase.from('products').insert(product).select().single();
    if (error) throw error;
    return data;
  },

  async updateProduct(id: string, updates: Database['public']['Tables']['products']['Update']) {
    const { data, error } = await supabase.from('products').update(updates).eq('id', id).select().single();
    if (error) throw error;
    return data;
  },

  async deleteProduct(id: string): Promise<void> {
    const { error } = await supabase.from('products').delete().eq('id', id);
    if (error) throw error;
  },
};
