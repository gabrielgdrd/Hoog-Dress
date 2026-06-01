import { useEffect, useState, useCallback, useRef } from 'react';
import { ordersService } from '../services/orders.service';
import type { OrderFull } from '../types/models';
import type { RealtimeChannel } from '@supabase/supabase-js';

export function useOrders(userId: string | null) {
  const [orders, setOrders] = useState<OrderFull[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!userId) { setOrders([]); setLoading(false); return; }
    try {
      const data = await ordersService.getOrdersByUser(userId);
      setOrders(data);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => { load(); }, [load]);

  return { orders, loading, refetch: load };
}

export function useOrder(orderId: string | null) {
  const [order, setOrder] = useState<OrderFull | null>(null);
  const [loading, setLoading] = useState(true);
  const channelRef = useRef<RealtimeChannel | null>(null);

  useEffect(() => {
    if (!orderId) return;
    let cancelled = false;

    ordersService.getOrder(orderId).then((data) => {
      if (!cancelled) { setOrder(data); setLoading(false); }
    });

    // Subscribe to real-time updates for live tracking
    channelRef.current = ordersService.subscribeToOrder(orderId, (updated) => {
      if (!cancelled) setOrder(updated);
    });

    return () => {
      cancelled = true;
      channelRef.current?.unsubscribe();
    };
  }, [orderId]);

  return { order, loading };
}

export function useShopOrders(shopId: string | null) {
  const [orders, setOrders] = useState<OrderFull[]>([]);
  const [loading, setLoading] = useState(true);
  const channelRef = useRef<RealtimeChannel | null>(null);

  const load = useCallback(async () => {
    if (!shopId) { setOrders([]); setLoading(false); return; }
    try {
      const data = await ordersService.getShopOrders(shopId);
      setOrders(data);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, [shopId]);

  useEffect(() => {
    load();
    if (!shopId) return;

    channelRef.current = ordersService.subscribeToShopOrders(shopId, (updated) => {
      setOrders(updated);
    });

    return () => { channelRef.current?.unsubscribe(); };
  }, [shopId, load]);

  return { orders, loading, refetch: load };
}
