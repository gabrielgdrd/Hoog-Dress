import { useEffect, useState, useCallback } from 'react';
import { productsService } from '../services/products.service';
import type { Product } from '../types/models';

export function useProductsByShop(shopId: string) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!shopId) return;
    try {
      setLoading(true);
      setError(null);
      const data = await productsService.getProductsByShop(shopId);
      setProducts(data);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, [shopId]);

  useEffect(() => { load(); }, [load]);

  return { products, loading, error, refetch: load };
}

export function useProduct(productId: string) {
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!productId) return;
    let cancelled = false;
    productsService.getProductById(productId).then((data) => {
      if (!cancelled) { setProduct(data); setLoading(false); }
      // fire-and-forget view increment
      productsService.incrementViews(productId).catch(() => {});
    });
    return () => { cancelled = true; };
  }, [productId]);

  return { product, loading };
}

export function useFeaturedProducts(limit = 20) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    productsService.getFeaturedProducts(limit).then((data) => {
      setProducts(data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [limit]);

  return { products, loading };
}

export function useTrendingProducts(limit = 20) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    productsService.getTrendingProducts(limit).then((data) => {
      setProducts(data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [limit]);

  return { products, loading };
}

export function useProductSearch(query: string, shopId?: string) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!query.trim()) { setProducts([]); return; }
    let cancelled = false;
    setLoading(true);
    const timer = setTimeout(() => {
      productsService.searchProducts(query, shopId).then((data) => {
        if (!cancelled) { setProducts(data); setLoading(false); }
      }).catch(() => {
        if (!cancelled) setLoading(false);
      });
    }, 300);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [query, shopId]);

  return { products, loading };
}
