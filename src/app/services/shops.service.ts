import { supabase } from '../../lib/supabase';
import type { Shop } from '../types/models';

export const shopsService = {
  async getShops(): Promise<Shop[]> {
    const { data, error } = await supabase
      .from('shops')
      .select('*')
      .eq('is_active', true)
      .order('is_featured', { ascending: false })
      .order('rating', { ascending: false });
    if (error) throw error;
    return (data ?? []) as Shop[];
  },

  async getFeaturedShops(): Promise<Shop[]> {
    const { data, error } = await supabase
      .from('shops')
      .select('*')
      .eq('is_active', true)
      .eq('is_featured', true)
      .order('rating', { ascending: false })
      .limit(6);
    if (error) throw error;
    return (data ?? []) as Shop[];
  },

  async getShopBySlug(slug: string): Promise<Shop | null> {
    const { data, error } = await supabase
      .from('shops')
      .select('*')
      .eq('slug', slug)
      .eq('is_active', true)
      .single();
    if (error) return null;
    return data as Shop;
  },

  async getShopById(id: string): Promise<Shop | null> {
    const { data, error } = await supabase
      .from('shops')
      .select('*')
      .eq('id', id)
      .single();
    if (error) return null;
    return data as Shop;
  },

  async getShopsByCategory(category: string): Promise<Shop[]> {
    const { data, error } = await supabase
      .from('shops')
      .select('*')
      .eq('is_active', true)
      .contains('categories', [category])
      .order('rating', { ascending: false });
    if (error) throw error;
    return (data ?? []) as Shop[];
  },

  async searchShops(query: string): Promise<Shop[]> {
    const { data, error } = await supabase
      .from('shops')
      .select('*')
      .eq('is_active', true)
      .or(`name.ilike.%${query}%,description.ilike.%${query}%`)
      .order('rating', { ascending: false });
    if (error) throw error;
    return (data ?? []) as Shop[];
  },

  async getShopWithProductCount(shopId: string): Promise<Shop | null> {
    const { data, error } = await supabase
      .from('shops')
      .select('*, products(count)')
      .eq('id', shopId)
      .single();
    if (error) return null;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const raw = data as any;
    return {
      ...raw,
      products_count: raw?.products?.[0]?.count ?? 0,
    } as Shop;
  },
};
