import { supabase } from '../../lib/supabase';
import type { CartItemFull, LocalCartItem } from '../types/models';

const CART_SELECT = `
  *,
  product:products(id,name,price,image_url,stock),
  shop:shops(id,slug,name)
`;

export const cartService = {
  async getCart(userId: string): Promise<CartItemFull[]> {
    const { data, error } = await supabase
      .from('cart_items')
      .select(CART_SELECT)
      .eq('user_id', userId)
      .order('created_at', { ascending: true });
    if (error) throw error;
    return (data ?? []) as unknown as CartItemFull[];
  },

  async addToCart(userId: string, productId: string, shopId: string, size: string, quantity = 1): Promise<CartItemFull> {
    // Check if item already exists
    const { data: existing } = await supabase
      .from('cart_items')
      .select('id, quantity')
      .eq('user_id', userId)
      .eq('product_id', productId)
      .eq('size', size)
      .maybeSingle();

    if (existing) {
      const { data, error } = await supabase
        .from('cart_items')
        .update({ quantity: existing.quantity + quantity })
        .eq('id', existing.id)
        .select(CART_SELECT)
        .single();
      if (error) throw error;
      return data as unknown as CartItemFull;
    }

    const { data, error } = await supabase
      .from('cart_items')
      .insert({ user_id: userId, product_id: productId, shop_id: shopId, size, quantity })
      .select(CART_SELECT)
      .single();
    if (error) throw error;
    return data as unknown as CartItemFull;
  },

  async updateQuantity(itemId: string, quantity: number): Promise<void> {
    if (quantity <= 0) {
      await cartService.removeFromCart(itemId);
      return;
    }
    const { error } = await supabase.from('cart_items').update({ quantity }).eq('id', itemId);
    if (error) throw error;
  },

  async removeFromCart(itemId: string): Promise<void> {
    const { error } = await supabase.from('cart_items').delete().eq('id', itemId);
    if (error) throw error;
  },

  async clearCart(userId: string): Promise<void> {
    const { error } = await supabase.from('cart_items').delete().eq('user_id', userId);
    if (error) throw error;
  },

  async clearCartByShop(userId: string, shopId: string): Promise<void> {
    const { error } = await supabase
      .from('cart_items')
      .delete()
      .eq('user_id', userId)
      .eq('shop_id', shopId);
    if (error) throw error;
  },

  /** Merge local (guest) cart items into user's Supabase cart after login */
  async mergeLocalCart(userId: string, localItems: LocalCartItem[]): Promise<void> {
    if (!localItems.length) return;

    for (const item of localItems) {
      const { data: existing } = await supabase
        .from('cart_items')
        .select('id, quantity')
        .eq('user_id', userId)
        .eq('product_id', item.productId)
        .eq('size', item.size)
        .maybeSingle();

      if (existing) {
        await supabase
          .from('cart_items')
          .update({ quantity: Math.max(existing.quantity, item.quantity) })
          .eq('id', existing.id);
      } else {
        await supabase.from('cart_items').insert({
          user_id: userId,
          product_id: item.productId,
          shop_id: item.shopId,
          quantity: item.quantity,
          size: item.size,
        });
      }
    }
  },

  async getCartCount(userId: string): Promise<number> {
    const { count, error } = await supabase
      .from('cart_items')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId);
    if (error) return 0;
    return count ?? 0;
  },
};
