import { motion, AnimatePresence } from 'motion/react';
import { X, ShoppingBag, Plus } from 'lucide-react';
import { useNavigate } from 'react-router';
import { useCart } from '../context/CartContext';
import { useProductsByShop } from '../hooks/useProducts';
import { toast } from 'sonner';
import type { Product } from '../types/models';

interface UpsellModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentShopId: string;
  currentProductId: string;
}

export default function UpsellModal({ isOpen, onClose, currentShopId, currentProductId }: UpsellModalProps) {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { products } = useProductsByShop(isOpen ? currentShopId : '');

  const shopProducts = products
    .filter((p) => p.id !== currentProductId)
    .sort(() => Math.random() - 0.5)
    .slice(0, 6);

  const handleAdd = async (product: Product) => {
    await addToCart({
      productId: product.id,
      shopId: product.shop_id,
      shopSlug: (product.shop as { slug: string } | undefined)?.slug ?? '',
      name: product.name,
      shop: (product.shop as { name: string } | undefined)?.name ?? '',
      price: product.price,
      size: product.sizes[0] ?? 'TU',
      image: product.image_url,
      stock: product.stock,
    });
    if (navigator.vibrate) navigator.vibrate(50);
    toast.success(`${product.name} ajouté !`);
  };

  const goToCart = () => {
    onClose();
    navigate('/cart');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-40"
            onClick={onClose}
          />
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] bg-white rounded-t-3xl z-50 pb-8"
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
              <h3 className="text-base font-bold text-gray-900">Ils ont aussi aimé</h3>
              <button onClick={onClose} className="p-2 rounded-full bg-gray-100">
                <X size={18} />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-3 p-4 overflow-y-auto max-h-72">
              {shopProducts.map((product) => (
                <div
                  key={product.id}
                  className="relative cursor-pointer"
                  onClick={() => { onClose(); navigate(`/product/${product.id}`); }}
                >
                  <div className="relative">
                    <img
                      src={product.image_url}
                      alt={product.name}
                      className="w-full h-24 object-cover rounded-xl"
                    />
                    <button
                      onClick={(e) => { e.stopPropagation(); handleAdd(product); }}
                      className="absolute bottom-1 right-1 w-6 h-6 rounded-full flex items-center justify-center text-white text-xs"
                      style={{ background: '#0066FF' }}
                    >
                      <Plus size={12} />
                    </button>
                  </div>
                  <p className="text-xs text-gray-700 mt-1 truncate">{product.name}</p>
                  <p className="text-xs font-bold" style={{ color: '#0066FF' }}>{product.price.toFixed(2)}€</p>
                </div>
              ))}
            </div>
            <div className="px-5 mt-2">
              <motion.button
                whileTap={{ scale: 0.98 }}
                onClick={goToCart}
                className="w-full py-4 rounded-2xl flex items-center justify-center gap-2 text-white font-bold text-base"
                style={{ background: 'linear-gradient(135deg, #0066FF, #00AEEF)' }}
              >
                <ShoppingBag size={20} />
                Voir mon panier
              </motion.button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
