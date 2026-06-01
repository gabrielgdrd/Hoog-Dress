import { supabase } from '../../lib/supabase';
import type { OrderFull } from '../types/models';
import type { Database } from '../types/database';

type OrderInsert = Database['public']['Tables']['orders']['Insert'];
type OrderItemInsert = Database['public']['Tables']['order_items']['Insert'];
type OrderStatus = Database['public']['Tables']['orders']['Row']['status'];

const ORDER_SELECT = `
  *,
  items:order_items(*, product:products(id,name,image_url)),
  shop:shops(id,name,logo_url,lat,lng),
  driver:drivers(*)
`;

export interface CreateOrderPayload {
  userId: string;
  shopId: string;
  items: OrderItemInsert[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  deliveryAddress: Database['public']['Tables']['orders']['Row']['delivery_address'];
  estimatedDelivery?: string;
}

export const ordersService = {
  async createOrder(payload: CreateOrderPayload): Promise<OrderFull> {
    const validationCode = Math.floor(1000 + Math.random() * 9000).toString();

    const orderInsert: OrderInsert = {
      user_id: payload.userId,
      shop_id: payload.shopId,
      subtotal: payload.subtotal,
      delivery_fee: payload.deliveryFee,
      total: payload.total,
      status: 'pending',
      delivery_address: payload.deliveryAddress,
      validation_code: validationCode,
      estimated_delivery: payload.estimatedDelivery ?? null,
      driver_id: null,
    };

    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert(orderInsert)
      .select()
      .single();
    if (orderError) throw orderError;

    const items = payload.items.map((item) => ({ ...item, order_id: order.id }));
    const { error: itemsError } = await supabase.from('order_items').insert(items);
    if (itemsError) throw itemsError;

    const result = await ordersService.getOrder(order.id);
    if (!result) throw new Error('Order not found after creation');
    return result;
  },

  async getOrder(orderId: string): Promise<OrderFull | null> {
    const { data, error } = await supabase
      .from('orders')
      .select(ORDER_SELECT)
      .eq('id', orderId)
      .single();
    if (error) return null;
    return data as unknown as OrderFull;
  },

  async getOrdersByUser(userId: string): Promise<OrderFull[]> {
    const { data, error } = await supabase
      .from('orders')
      .select(ORDER_SELECT)
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data ?? []) as unknown as OrderFull[];
  },

  async updateOrderStatus(orderId: string, status: OrderStatus): Promise<void> {
    const { error } = await supabase
      .from('orders')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', orderId);
    if (error) throw error;
  },

  async assignDriver(orderId: string, driverId: string): Promise<void> {
    const { error } = await supabase
      .from('orders')
      .update({ driver_id: driverId, status: 'picked_up' as OrderStatus, updated_at: new Date().toISOString() })
      .eq('id', orderId);
    if (error) throw error;
  },

  async getShopOrders(shopId: string): Promise<OrderFull[]> {
    const { data, error } = await supabase
      .from('orders')
      .select(ORDER_SELECT)
      .eq('shop_id', shopId)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data ?? []) as unknown as OrderFull[];
  },

  subscribeToOrder(orderId: string, callback: (order: OrderFull) => void) {
    return supabase
      .channel(`order:${orderId}`)
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'orders', filter: `id=eq.${orderId}` },
        async () => {
          const updated = await ordersService.getOrder(orderId);
          if (updated) callback(updated);
        },
      )
      .subscribe();
  },

  subscribeToShopOrders(shopId: string, callback: (orders: OrderFull[]) => void) {
    return supabase
      .channel(`shop_orders:${shopId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'orders', filter: `shop_id=eq.${shopId}` },
        async () => {
          const orders = await ordersService.getShopOrders(shopId);
          callback(orders);
        },
      )
      .subscribe();
  },
};
