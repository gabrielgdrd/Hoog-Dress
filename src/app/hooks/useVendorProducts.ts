import { useEffect, useState, useCallback } from 'react';
import { productsService } from '../services/products.service';
import type { Product } from '../types/models';

export function useVendorProducts(shopId: string | null) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!shopId) { setProducts([]); setLoading(false); return; }
    try {
      const data = await productsService.getVendorProducts(shopId);
      setProducts(data);
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [shopId]);

  useEffect(() => { load(); }, [load]);

  return { products, loading, refetch: load };
}
