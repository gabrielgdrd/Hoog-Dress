import { useEffect, useState, useCallback } from 'react';
import { shopsService } from '../services/shops.service';
import type { Shop } from '../types/models';

export function useShops() {
  const [shops, setShops] = useState<Shop[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await shopsService.getShops();
      setShops(data);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  return { shops, loading, error, refetch: load };
}

export function useShop(slug: string) {
  const [shop, setShop] = useState<Shop | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;
    let cancelled = false;
    setLoading(true);
    shopsService.getShopBySlug(slug).then((data) => {
      if (!cancelled) {
        setShop(data);
        setLoading(false);
      }
    }).catch((e) => {
      if (!cancelled) {
        setError((e as Error).message);
        setLoading(false);
      }
    });
    return () => { cancelled = true; };
  }, [slug]);

  return { shop, loading, error };
}

export function useShopsByCategory(category: string) {
  const [shops, setShops] = useState<Shop[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!category) return;
    let cancelled = false;
    setLoading(true);
    shopsService.getShopsByCategory(category).then((data) => {
      if (!cancelled) { setShops(data); setLoading(false); }
    }).catch(() => {
      if (!cancelled) setLoading(false);
    });
    return () => { cancelled = true; };
  }, [category]);

  return { shops, loading };
}
