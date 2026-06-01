import { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Search, Star, Clock, ShoppingBag, Plus, Users, Zap } from 'lucide-react';
import { useNavigate, useParams } from 'react-router';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useShop } from '../hooks/useShops';
import { useProductsByShop } from '../hooks/useProducts';
import { useAddresses } from '../hooks/useAddresses';
import { estimateDeliveryFromCoords, estimateCoordinatesFromPostalCode, determineDistrict } from '../utils/delivery';
import { getFomoData } from '../utils/fomo';
import Timer from '../components/Timer';
import BrandLogo from '../components/BrandLogo';
import { toast } from 'sonner';
import type { Product } from '../types/models';

export default function Shop() {
  const { shopSlug } = useParams<{ shopSlug: string }>();
  const navigate = useNavigate();
  const { addToCart, totalItems } = useCart();
  const { user } = useAuth();
  const { shop, loading: shopLoading } = useShop(shopSlug ?? '');
  const { products, loading: productsLoading } = useProductsByShop(shop?.id ?? '');
  const { defaultAddress } = useAddresses(user?.id ?? null);
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('Tous');

  const categories = useMemo(
    () => ['Tous', ...Array.from(new Set(products.map((p) => p.category)))],
    [products],
  );

  const deliveryEstimate = useMemo(() => {
    if (!shop) return null;
    const shopCoords = shop.lat && shop.lng ? { lat: shop.lat, lng: shop.lng } : null;
    if (!shopCoords) return { minMinutes: shop.delivery_min, maxMinutes: shop.delivery_max };

    if (defaultAddress) {
      const customerCoords = defaultAddress.lat && defaultAddress.lng
        ? { lat: defaultAddress.lat, lng: defaultAddress.lng }
        : estimateCoordinatesFromPostalCode(defaultAddress.postal_code);
      const shopDistrict = determineDistrict(shop.postal_code ?? '31000', shopCoords);
      return estimateDeliveryFromCoords(shopCoords, shopDistrict, customerCoords, defaultAddress.postal_code);
    }
    return { minMinutes: shop.delivery_min, maxMinutes: shop.delivery_max };
  }, [shop, defaultAddress]);

  const filtered = products.filter((p) => {
    const matchQ = p.name.toLowerCase().includes(query.toLowerCase());
    const matchCat = activeCategory === 'Tous' || p.category === activeCategory;
    return matchQ && matchCat;
  });

  if (!shopLoading && !shop) {
    return (
      <div className="flex items-center justify-center h-dvh text-gray-400">
        <p>Boutique introuvable</p>
      </div>
    );
  }

  const handleQuickAdd = async (product: Product, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!shop) return;
    await addToCart({
      productId: product.id,
      shopId: product.shop_id,
      shopSlug: shop.slug,
      name: product.name,
      shop: shop.name,
      price: product.price,
      size: product.sizes[0] ?? 'TU',
      image: product.image_url,
      stock: product.stock,
    });
    if (navigator.vibrate) navigator.vibrate([30, 10, 30]);
    toast.success(`✓ ${product.name} ajouté`, { duration: 2000 });
  };

  const loading = shopLoading || productsLoading;

  return (
    <div className="min-h-dvh pb-28" style={{ background: 'var(--bg)' }}>

      {/* ── BRAND HERO COVER ── */}
      <div
        className="relative overflow-hidden"
        style={{ height: 220, background: `linear-gradient(160deg, ${shop?.cover_color ?? '#0066FF'} 0%, ${shop?.cover_color ?? '#0066FF'}dd 60%, #000 100%)` }}
      >
        <div className="absolute inset-0 opacity-30"
          style={{ background: 'radial-gradient(ellipse at 50% 120%, rgba(0,102,255,0.6) 0%, transparent 70%)' }} />

        <div className="absolute top-12 left-0 right-0 px-5 flex items-center justify-between">
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => navigate(-1)}
            className="w-10 h-10 rounded-2xl flex items-center justify-center"
            style={{ background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.2)' }}
          >
            <ArrowLeft size={18} className="text-white" />
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => navigate('/cart')}
            className="relative w-10 h-10 rounded-2xl flex items-center justify-center"
            style={{ background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.2)' }}
          >
            <ShoppingBag size={18} className="text-white" />
            {totalItems > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-orange-500 text-white text-[9px] flex items-center justify-center font-black">
                {totalItems}
              </span>
            )}
          </motion.button>
        </div>

        <div className="absolute inset-0 flex flex-col items-center justify-center pb-4">
          {shop && (
            <>
              <div className="mb-3">
                <BrandLogo shopSlug={shop.slug} size={56} />
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1">
                  <Star size={13} fill="#F59E0B" stroke="none" />
                  <span className="text-white text-xs font-bold">{shop.rating.toFixed(1)}</span>
                  <span className="text-white/60 text-xs">({shop.review_count})</span>
                </div>
                <div className="w-px h-3 bg-white/30" />
                <div className="flex items-center gap-1">
                  <Zap size={12} className="text-white/80" />
                  <span className="text-white text-xs font-semibold">
                    {deliveryEstimate ? `${deliveryEstimate.minMinutes}-${deliveryEstimate.maxMinutes} min` : `${shop.delivery_min}-${shop.delivery_max} min`}
                  </span>
                </div>
                <div className="w-px h-3 bg-white/30" />
                <div className="flex items-center gap-1">
                  <Users size={12} className="text-white/80" />
                  <span className="text-white text-xs font-semibold">Toulouse</span>
                </div>
              </div>
            </>
          )}
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-12"
          style={{ background: 'linear-gradient(to bottom, transparent, var(--bg))' }} />
      </div>

      {/* ── SEARCH + CATEGORIES ── */}
      <div className="px-4 pt-2 pb-3 bg-white sticky top-0 z-20" style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.04)' }}>
        <div className="flex items-center gap-2 px-3 py-2.5 rounded-2xl bg-gray-50 mb-3">
          <Search size={15} className="text-gray-400 shrink-0" />
          <input
            type="text"
            placeholder={`Chercher dans ${shop?.name ?? ''}…`}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex-1 text-sm outline-none bg-transparent text-gray-800 placeholder-gray-400"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-0.5">
          {categories.map((cat) => (
            <motion.button
              key={cat}
              whileTap={{ scale: 0.93 }}
              onClick={() => setActiveCategory(cat)}
              className="shrink-0 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all"
              style={activeCategory === cat
                ? { background: 'linear-gradient(135deg, #0066FF, #00AEEF)', color: '#fff', boxShadow: '0 3px 10px rgba(0,102,255,0.3)' }
                : { background: '#F1F5F9', color: '#64748B' }}
            >
              {cat}
            </motion.button>
          ))}
        </div>
      </div>

      {/* ── PRODUCTS GRID ── */}
      <div className="px-4 pt-2">
        {loading ? (
          <div className="grid grid-cols-2 gap-3">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="rounded-3xl overflow-hidden animate-shimmer h-56" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {filtered.map((product, idx) => {
              const fomo = getFomoData(product.id);
              const discount = product.original_price ? Math.round((1 - product.price / product.original_price) * 100) : 0;
              return (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.04 }}
                  whileTap={{ scale: 0.97 }}
                  className="rounded-3xl overflow-hidden cursor-pointer bg-white"
                  style={{ boxShadow: 'var(--shadow-card)' }}
                  onClick={() => navigate(`/product/${product.id}`)}
                >
                  {/* Image */}
                  <div className="relative" style={{ height: 160 }}>
                    <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" />
                    <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.3) 0%, transparent 50%)' }} />

                    <div className="absolute top-2 left-2 flex flex-col gap-1">
                      {product.is_trending && (
                        <motion.span
                          animate={{ scale: [1, 1.06, 1] }}
                          transition={{ duration: 2, repeat: Infinity }}
                          className="text-[9px] font-black px-2 py-0.5 rounded-full"
                          style={{ background: '#FF6B35', color: '#fff' }}
                        >
                          🔥 HOT
                        </motion.span>
                      )}
                      {product.is_new_arrival && (
                        <span className="text-[9px] font-black px-2 py-0.5 rounded-full bg-emerald-500 text-white">
                          ✨ NOUVEAU
                        </span>
                      )}
                      {product.is_top_seller && (
                        <span className="text-[9px] font-black px-2 py-0.5 rounded-full bg-blue-500 text-white">
                          ⭐ BEST
                        </span>
                      )}
                    </div>

                    {discount > 0 && (
                      <div className="absolute top-2 right-2 text-[10px] font-black px-1.5 py-0.5 rounded-full bg-red-500 text-white">
                        -{discount}%
                      </div>
                    )}

                    {product.stock <= 4 && (
                      <motion.div
                        animate={{ opacity: [1, 0.7, 1] }}
                        transition={{ duration: 1.5, repeat: Infinity }}
                        className="absolute bottom-2 left-2 text-[9px] font-black px-2 py-0.5 rounded-full"
                        style={{ background: 'rgba(239,68,68,0.9)', color: '#fff' }}
                      >
                        ⚡ Plus que {product.stock}
                      </motion.div>
                    )}

                    <motion.button
                      whileTap={{ scale: 0.85 }}
                      onClick={(e) => handleQuickAdd(product, e)}
                      className="absolute bottom-2 right-2 w-8 h-8 rounded-xl flex items-center justify-center text-white shadow-lg"
                      style={{ background: 'linear-gradient(135deg, #0066FF, #00AEEF)', boxShadow: '0 4px 12px rgba(0,102,255,0.4)' }}
                    >
                      <Plus size={15} />
                    </motion.button>
                  </div>

                  {/* Info */}
                  <div className="p-3">
                    <p className="text-xs font-bold text-gray-800 truncate leading-tight">{product.name}</p>
                    <div className="flex items-center gap-2 mt-1.5">
                      <span className="text-sm font-black" style={{ color: 'var(--primary)' }}>{product.price.toFixed(2)}€</span>
                      {product.original_price && (
                        <span className="text-xs text-gray-400 line-through">{product.original_price.toFixed(2)}€</span>
                      )}
                    </div>
                    {(product.views_today ?? 0) > 50 && (
                      <p className="text-[9px] text-gray-400 mt-1 flex items-center gap-1">
                        <span>👀</span>
                        <span>{fomo.watching} personnes regardent</span>
                      </p>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* ── STICKY PROMO ── */}
      <div className="fixed bottom-20 left-1/2 -translate-x-1/2 w-[calc(100%-32px)] max-w-[398px] z-20">
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="px-4 py-3 rounded-2xl flex items-center justify-between"
          style={{ background: 'rgba(255,255,255,0.92)', backdropFilter: 'blur(16px)', boxShadow: '0 8px 32px rgba(0,0,0,0.12)', border: '1px solid rgba(255,255,255,0.6)' }}
        >
          <div>
            <p className="text-xs font-bold text-gray-800">🎁 -15% première commande</p>
            <p className="text-[10px] text-gray-400">Code : <span className="font-black text-blue-600">HOOG15</span></p>
          </div>
          <Timer minutes={45} label="Expire" />
        </motion.div>
      </div>
    </div>
  );
}
