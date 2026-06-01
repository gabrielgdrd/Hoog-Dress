import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Heart, ShoppingBag, Zap, MapPin, Eye, ShoppingCart } from 'lucide-react';
import { useNavigate, useParams } from 'react-router';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useProduct, useProductsByShop } from '../hooks/useProducts';
import { useAddresses } from '../hooks/useAddresses';
import { estimateDeliveryFromCoords, estimateCoordinatesFromPostalCode, determineDistrict, formatDeliveryEstimate } from '../utils/delivery';
import { getFomoData } from '../utils/fomo';
import UpsellModal from '../components/UpsellModal';
import { toast } from 'sonner';

export default function Product() {
  const { productId } = useParams<{ productId: string }>();
  const navigate = useNavigate();
  const { addToCart, totalItems } = useCart();
  const { user } = useAuth();
  const { product, loading } = useProduct(productId ?? '');
  const { products: related } = useProductsByShop(product?.shop_id ?? '');
  const { defaultAddress } = useAddresses(user?.id ?? null);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [liked, setLiked] = useState(false);
  const [showUpsell, setShowUpsell] = useState(false);
  const [sizeError, setSizeError] = useState(false);
  const [added, setAdded] = useState(false);

  const fomo = product ? getFomoData(product.id) : null;

  const shop = product?.shop as { id: string; name: string; slug: string; logo_url: string | null; cover_color: string } | undefined;

  const deliveryEstimate = useMemo(() => {
    if (!product || !shop) return null;
    // shop lat/lng not in the join — use defaultAddress only if available
    if (!defaultAddress) return null;
    const customerCoords = defaultAddress.lat && defaultAddress.lng
      ? { lat: defaultAddress.lat, lng: defaultAddress.lng }
      : estimateCoordinatesFromPostalCode(defaultAddress.postal_code);
    // Without shop coords, we can't do precise estimate
    return { minMinutes: 25, maxMinutes: 45, distanceKm: 0, district: determineDistrict(defaultAddress.postal_code, customerCoords), shopDistrict: 'Centre' as const, trafficFactor: 1 };
  }, [product, shop, defaultAddress]);

  const relatedProducts = related.filter((p) => p.id !== productId).slice(0, 8);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-dvh">
        <div className="w-8 h-8 border-2 border-blue-200 border-t-blue-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (!product || !shop) {
    return (
      <div className="flex items-center justify-center h-dvh text-gray-400">Produit introuvable</div>
    );
  }

  const discount = product.original_price ? Math.round((1 - product.price / product.original_price) * 100) : 0;

  const handleAddToCart = async () => {
    if (!selectedSize) {
      setSizeError(true);
      setTimeout(() => setSizeError(false), 1500);
      return;
    }
    await addToCart({
      productId: product.id,
      shopId: product.shop_id,
      shopSlug: shop.slug,
      name: product.name,
      shop: shop.name,
      price: product.price,
      size: selectedSize,
      image: product.image_url,
      stock: product.stock,
    });
    if (navigator.vibrate) navigator.vibrate([30, 15, 50]);
    setAdded(true);
    toast.success(`${product.name} (${selectedSize}) ajouté !`, { duration: 2500 });
    setTimeout(() => { setAdded(false); setShowUpsell(true); }, 500);
  };

  return (
    <div className="min-h-dvh pb-36" style={{ background: 'var(--bg)' }}>

      {/* ── HERO IMAGE ── */}
      <div className="relative" style={{ height: '62vh', maxHeight: 480 }}>
        <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" />
        <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, rgba(0,0,0,0.25) 0%, transparent 40%, rgba(0,0,0,0.15) 100%)' }} />

        <div className="absolute top-12 left-0 right-0 px-5 flex items-center justify-between">
          <motion.button whileTap={{ scale: 0.9 }} onClick={() => navigate(-1)}
            className="w-10 h-10 rounded-2xl flex items-center justify-center"
            style={{ background: 'rgba(255,255,255,0.9)', backdropFilter: 'blur(12px)' }}>
            <ArrowLeft size={18} />
          </motion.button>
          <div className="flex gap-2">
            <motion.button whileTap={{ scale: 0.9 }} onClick={() => setLiked(!liked)}
              className="w-10 h-10 rounded-2xl flex items-center justify-center"
              style={{ background: 'rgba(255,255,255,0.9)', backdropFilter: 'blur(12px)' }}>
              <Heart size={18} fill={liked ? '#ef4444' : 'none'} stroke={liked ? '#ef4444' : '#374151'} />
            </motion.button>
            <motion.button whileTap={{ scale: 0.9 }} onClick={() => navigate('/cart')}
              className="relative w-10 h-10 rounded-2xl flex items-center justify-center"
              style={{ background: 'rgba(255,255,255,0.9)', backdropFilter: 'blur(12px)' }}>
              <ShoppingBag size={18} />
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-blue-500 text-white text-[9px] flex items-center justify-center font-black">
                  {totalItems}
                </span>
              )}
            </motion.button>
          </div>
        </div>

        <div className="absolute top-[72px] left-5 flex flex-col gap-1.5 mt-2">
          {product.is_trending && (
            <motion.span animate={{ scale: [1, 1.05, 1] }} transition={{ duration: 2, repeat: Infinity }}
              className="text-[10px] font-black px-3 py-1 rounded-full" style={{ background: '#FF6B35', color: '#fff' }}>
              🔥 Tendance
            </motion.span>
          )}
          {product.is_new_arrival && (
            <span className="text-[10px] font-black px-3 py-1 rounded-full bg-emerald-500 text-white">✨ Nouveau</span>
          )}
          {product.is_top_seller && (
            <span className="text-[10px] font-black px-3 py-1 rounded-full bg-blue-500 text-white">⭐ Best Seller</span>
          )}
        </div>

        {discount > 0 && (
          <div className="absolute top-[72px] right-5 mt-2 text-sm font-black px-3 py-1.5 rounded-full bg-red-500 text-white shadow-lg">
            -{discount}%
          </div>
        )}

        <div className="absolute bottom-0 left-0 right-0 px-5 pb-4">
          <p className="text-white/80 text-xs font-semibold">{shop.name}</p>
          <p className="text-white text-lg font-black leading-tight" style={{ letterSpacing: '-0.02em' }}>{product.name}</p>
        </div>
      </div>

      {/* ── MAIN INFO CARD ── */}
      <div className="mx-4 -mt-6 relative z-10 rounded-3xl bg-white p-5" style={{ boxShadow: 'var(--shadow-float)' }}>
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex-1">
            <p className="text-xs font-bold mb-0.5" style={{ color: 'var(--primary)' }}>{shop.name}</p>
            <h1 className="text-base font-extrabold text-gray-900 leading-tight" style={{ letterSpacing: '-0.01em' }}>{product.name}</h1>
          </div>
          <div className="text-right">
            <div className="text-2xl font-black" style={{ color: 'var(--primary)', letterSpacing: '-0.02em' }}>
              {product.price.toFixed(2)}€
            </div>
            {product.original_price && (
              <div className="text-xs text-gray-400 line-through">{product.original_price.toFixed(2)}€</div>
            )}
          </div>
        </div>

        {/* FOMO social proof */}
        {fomo && (
          <div className="flex items-center gap-3 py-3 border-t border-b border-gray-50 mb-3">
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              <span className="text-xs text-gray-600">
                <span className="font-bold text-gray-900">{fomo.watching}</span> personnes regardent
              </span>
            </div>
            <div className="w-px h-4 bg-gray-100" />
            <div className="flex items-center gap-1.5">
              <ShoppingCart size={11} style={{ color: 'var(--urgency)' }} />
              <span className="text-xs text-gray-600">
                <span className="font-bold text-gray-900">{fomo.soldToday}</span> vendus aujourd'hui
              </span>
            </div>
          </div>
        )}

        <div className="flex items-center gap-2 mb-3">
          <Eye size={13} className="text-gray-400" />
          <p className="text-xs text-gray-500">
            Très populaire à <span className="font-bold text-gray-700">Toulouse</span>
            {fomo && <> · Acheté il y a <span className="font-bold text-gray-700">{fomo.minutesAgo} min</span></>}
          </p>
        </div>
      </div>

      {/* ── DELIVERY ESTIMATE ── */}
      <div className="mx-4 mt-3">
        <div className="p-4 rounded-2xl flex items-center gap-3" style={{ background: 'linear-gradient(135deg, #EEF4FF, #F0FAFF)', border: '1.5px solid #DBEAFE' }}>
          <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: 'linear-gradient(135deg, #0066FF, #00AEEF)' }}>
            <Zap size={18} className="text-white" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-extrabold text-gray-900">
              {deliveryEstimate ? `Livraison en ${formatDeliveryEstimate(deliveryEstimate)}` : 'Livraison en 25-45 min'}
            </p>
            <p className="text-xs text-gray-500 mt-0.5">
              {defaultAddress ? `Zone ${deliveryEstimate?.district ?? 'Toulouse'}` : 'Ajoutez votre adresse pour une estimation précise'}
            </p>
          </div>
          {!defaultAddress && (
            <button onClick={() => navigate('/addresses')} className="flex items-center gap-1 text-xs font-bold shrink-0" style={{ color: 'var(--primary)' }}>
              <MapPin size={12} /> Définir
            </button>
          )}
        </div>
      </div>

      {/* ── STOCK WARNING ── */}
      {product.stock <= 5 && (
        <motion.div
          animate={{ scale: [1, 1.01, 1] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="mx-4 mt-3 p-3.5 rounded-2xl flex items-center gap-2"
          style={{ background: '#FFF5F2', border: '1.5px solid #FECACA' }}
        >
          <span className="text-base">⚡</span>
          <p className="text-xs font-bold" style={{ color: '#DC2626' }}>
            Plus que <span className="text-sm font-black">{product.stock}</span> articles en stock !
          </p>
        </motion.div>
      )}

      {/* ── SIZE SELECTOR ── */}
      <div className="mx-4 mt-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-extrabold text-gray-900">Choisir une taille</h3>
          <AnimatePresence>
            {sizeError && (
              <motion.p initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}
                className="text-xs font-bold text-red-500">
                Sélectionne une taille
              </motion.p>
            )}
          </AnimatePresence>
        </div>
        <div className="flex flex-wrap gap-2">
          {product.sizes.map((size) => (
            <motion.button
              key={size}
              whileTap={{ scale: 0.92 }}
              onClick={() => setSelectedSize(size)}
              className="px-4 py-2.5 rounded-xl text-sm font-bold border-2 transition-all"
              style={selectedSize === size
                ? { background: 'linear-gradient(135deg, #0066FF, #00AEEF)', color: '#fff', borderColor: '#0066FF', boxShadow: '0 4px 12px rgba(0,102,255,0.35)' }
                : { background: '#fff', color: '#374151', borderColor: sizeError ? '#FCA5A5' : '#E2E8F0' }}
            >
              {size}
            </motion.button>
          ))}
        </div>
      </div>

      {/* ── RELATED PRODUCTS ── */}
      {relatedProducts.length > 0 && (
        <div className="mt-6 px-4">
          <h3 className="text-sm font-extrabold text-gray-900 mb-3">Vous pourriez aussi aimer</h3>
          <div className="flex gap-3 overflow-x-auto pb-2">
            {relatedProducts.map((p) => (
              <motion.div key={p.id} whileTap={{ scale: 0.96 }}
                className="shrink-0 w-28 cursor-pointer"
                onClick={() => navigate(`/product/${p.id}`)}>
                <div className="relative rounded-2xl overflow-hidden" style={{ height: 110 }}>
                  <img src={p.image_url} alt={p.name} className="w-full h-full object-cover" />
                  {p.original_price && (
                    <div className="absolute top-1.5 right-1.5 text-[9px] font-black px-1 py-0.5 rounded bg-red-500 text-white">
                      -{Math.round((1 - p.price / p.original_price) * 100)}%
                    </div>
                  )}
                </div>
                <p className="text-[10px] text-gray-700 mt-1.5 font-semibold truncate">{p.name}</p>
                <p className="text-xs font-black mt-0.5" style={{ color: 'var(--primary)' }}>{p.price.toFixed(2)}€</p>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* ── STICKY CTA ── */}
      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] px-4 pb-8 pt-4"
        style={{ background: 'rgba(248,250,252,0.92)', backdropFilter: 'blur(20px)', borderTop: '1px solid rgba(226,232,240,0.8)' }}>
        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={handleAddToCart}
          className="w-full py-4 rounded-2xl text-white font-extrabold text-base flex items-center justify-center gap-2.5 relative overflow-hidden"
          animate={added ? {} : {
            boxShadow: ['0 8px 30px rgba(0,102,255,0.3)', '0 12px 40px rgba(0,102,255,0.5)', '0 8px 30px rgba(0,102,255,0.3)'],
          }}
          transition={{ duration: 2.5, repeat: Infinity }}
          style={{ background: added ? '#22C55E' : 'linear-gradient(135deg, #0066FF 0%, #00AEEF 100%)' }}
        >
          {added ? (
            <>Ajouté au panier !</>
          ) : (
            <>
              <ShoppingBag size={20} />
              Ajouter au panier
              {selectedSize && <span className="text-white/80 text-sm">· {selectedSize}</span>}
            </>
          )}
        </motion.button>
      </div>

      <UpsellModal
        isOpen={showUpsell}
        onClose={() => setShowUpsell(false)}
        currentShopId={product.shop_id}
        currentProductId={product.id}
      />
    </div>
  );
}
