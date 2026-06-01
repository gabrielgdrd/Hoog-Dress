import { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Clock, MapPin, Trash2, Plus, Minus, ShoppingBag, Tag } from 'lucide-react';
import { useNavigate } from 'react-router';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useAddresses } from '../hooks/useAddresses';
import { estimateDeliveryFromCoords, estimateCoordinatesFromPostalCode, determineDistrict, formatDeliveryEstimate } from '../utils/delivery';
import AddressManager from '../components/AddressManager';

export default function Cart() {
  const navigate = useNavigate();
  const { items, removeFromCart, updateQuantity, subtotal, deliveryFee, total } = useCart();
  const { user } = useAuth();
  const { defaultAddress } = useAddresses(user?.id ?? null);
  const [showAddressManager, setShowAddressManager] = useState(false);
  const [promoCode, setPromoCode] = useState('');
  const [promoApplied, setPromoApplied] = useState(false);

  const deliveryEstimate = useMemo(() => {
    if (!items.length || !defaultAddress) return null;
    const customerCoords = defaultAddress.lat && defaultAddress.lng
      ? { lat: defaultAddress.lat, lng: defaultAddress.lng }
      : estimateCoordinatesFromPostalCode(defaultAddress.postal_code);
    const shopDistrict = determineDistrict('31000', { lat: 43.6047, lng: 1.4442 });
    return estimateDeliveryFromCoords({ lat: 43.6047, lng: 1.4442 }, shopDistrict, customerCoords, defaultAddress.postal_code);
  }, [items, defaultAddress]);

  const applyPromo = () => {
    if (promoCode.toUpperCase() === 'HOOG15') {
      setPromoApplied(true);
    }
  };

  const discount = promoApplied ? subtotal * 0.15 : 0;
  const finalTotal = total - discount;

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-dvh px-8 text-center" style={{ background: 'var(--bg)' }}>
        <div className="w-20 h-20 rounded-full bg-gray-50 flex items-center justify-center mb-4">
          <ShoppingBag size={32} className="text-gray-300" />
        </div>
        <h2 className="text-xl font-extrabold text-gray-900 mb-2">Panier vide</h2>
        <p className="text-sm text-gray-500 mb-6">Découvrez nos boutiques partenaires</p>
        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={() => navigate('/')}
          className="px-8 py-4 rounded-2xl text-white font-bold"
          style={{ background: 'linear-gradient(135deg, #0066FF, #00AEEF)' }}
        >
          Explorer les boutiques
        </motion.button>
      </div>
    );
  }

  return (
    <div className="min-h-dvh pb-40" style={{ background: 'var(--bg)' }}>
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-md px-5 pt-12 pb-4 flex items-center gap-3 border-b border-gray-100">
        <button onClick={() => navigate(-1)} className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center">
          <ArrowLeft size={18} />
        </button>
        <h1 className="text-lg font-extrabold text-gray-900">Mon panier</h1>
        <span className="ml-auto text-sm text-gray-400">{items.length} article{items.length > 1 ? 's' : ''}</span>
      </div>

      {/* Delivery estimate */}
      {deliveryEstimate && (
        <div className="mx-5 mt-4 p-4 rounded-2xl bg-blue-50 border border-blue-100 flex items-center gap-3">
          <Clock size={20} style={{ color: '#0066FF' }} />
          <div>
            <p className="text-sm font-bold text-gray-900">
              Livraison en {formatDeliveryEstimate(deliveryEstimate)}
            </p>
            <p className="text-xs text-gray-500">
              {deliveryEstimate.distanceKm} km · Zone {deliveryEstimate.district}
            </p>
          </div>
        </div>
      )}

      {/* Items */}
      <div className="px-5 mt-4 space-y-3">
        {items.map((item, idx) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            className="bg-white rounded-2xl p-4 flex gap-3 shadow-sm"
          >
            <img
              src={item.image}
              alt={item.name}
              className="w-20 h-20 object-cover rounded-xl shrink-0"
            />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-gray-900 truncate">{item.name}</p>
              <p className="text-xs text-gray-500">{item.shop} · Taille {item.size}</p>
              <p className="text-sm font-black mt-1" style={{ color: '#0066FF' }}>
                {(item.price * item.quantity).toFixed(2)}€
              </p>
              <div className="flex items-center justify-between mt-2">
                <div className="flex items-center gap-2 bg-gray-50 rounded-xl px-2 py-1">
                  <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="w-6 h-6 flex items-center justify-center">
                    <Minus size={13} />
                  </button>
                  <span className="text-sm font-bold w-5 text-center">{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="w-6 h-6 flex items-center justify-center">
                    <Plus size={13} />
                  </button>
                </div>
                <button onClick={() => removeFromCart(item.id)} className="p-1.5 rounded-lg bg-red-50">
                  <Trash2 size={15} className="text-red-400" />
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Promo code */}
      <div className="mx-5 mt-4 p-4 bg-white rounded-2xl shadow-sm">
        <div className="flex items-center gap-2">
          <Tag size={16} className="text-gray-400 shrink-0" />
          <input
            type="text"
            placeholder="Code promo"
            value={promoCode}
            onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
            disabled={promoApplied}
            className={`flex-1 text-sm outline-none ${promoApplied ? 'text-emerald-600 font-bold' : 'text-gray-800'}`}
          />
          {!promoApplied ? (
            <button
              onClick={applyPromo}
              className="text-xs font-bold px-3 py-1.5 rounded-xl text-white"
              style={{ background: '#0066FF' }}
            >
              Appliquer
            </button>
          ) : (
            <span className="text-xs font-bold text-emerald-600">-15%</span>
          )}
        </div>
      </div>

      {/* Delivery address */}
      <div className="mx-5 mt-4 p-4 bg-white rounded-2xl shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <MapPin size={16} style={{ color: '#0066FF' }} />
            <span className="text-sm font-bold text-gray-900">Adresse de livraison</span>
          </div>
          <button
            onClick={() => setShowAddressManager(true)}
            className="text-xs font-semibold"
            style={{ color: '#0066FF' }}
          >
            {defaultAddress ? 'Modifier' : 'Ajouter'}
          </button>
        </div>
        {defaultAddress ? (
          <div className="text-xs text-gray-600">
            <p className="font-semibold">{defaultAddress.street}</p>
            {defaultAddress.complement && <p>{defaultAddress.complement}</p>}
            <p>{defaultAddress.postal_code} {defaultAddress.city}</p>
          </div>
        ) : (
          <p className="text-xs text-gray-400">Aucune adresse pour l'instant</p>
        )}
      </div>

      {/* Summary */}
      <div className="mx-5 mt-4 p-4 bg-white rounded-2xl shadow-sm space-y-3">
        <div className="flex justify-between text-sm text-gray-600">
          <span>Sous-total</span>
          <span className="font-semibold">{subtotal.toFixed(2)}€</span>
        </div>
        {promoApplied && (
          <div className="flex justify-between text-sm text-emerald-600">
            <span>Réduction HOOG15 (-15%)</span>
            <span className="font-semibold">-{discount.toFixed(2)}€</span>
          </div>
        )}
        <div className="flex justify-between text-sm text-gray-600">
          <span>Livraison</span>
          <span className="font-semibold">{deliveryFee.toFixed(2)}€</span>
        </div>
        <div className="border-t border-gray-100 pt-3 flex justify-between text-base">
          <span className="font-extrabold text-gray-900">Total</span>
          <span className="font-extrabold" style={{ color: '#0066FF' }}>{finalTotal.toFixed(2)}€</span>
        </div>
      </div>

      {/* Bottom CTA */}
      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] px-5 pb-8 pt-4 bg-white/95 backdrop-blur-md border-t border-gray-100">
        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={() => navigate('/payment')}
          className="w-full py-4 rounded-2xl text-white font-extrabold text-base flex items-center justify-center gap-2"
          style={{ background: 'linear-gradient(135deg, #0066FF, #00AEEF)' }}
          animate={{
            boxShadow: ['0 10px 40px rgba(0,102,255,0.3)', '0 15px 50px rgba(0,102,255,0.5)', '0 10px 40px rgba(0,102,255,0.3)'],
          }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <ShoppingBag size={20} />
          Passer au paiement · {finalTotal.toFixed(2)}€
        </motion.button>
      </div>

      <AddressManager
        isOpen={showAddressManager}
        onClose={() => setShowAddressManager(false)}
      />
    </div>
  );
}
