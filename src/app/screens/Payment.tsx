import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, CreditCard, MapPin, Lock, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useAddresses } from '../hooks/useAddresses';
import { toast } from 'sonner';

type PaymentMethod = 'card' | 'paypal' | 'apple' | 'google';

export default function Payment() {
  const navigate = useNavigate();
  const { items, subtotal, deliveryFee, total, clearCart } = useCart();
  const { user } = useAuth();
  const { defaultAddress } = useAddresses(user?.id ?? null);
  const [method, setMethod] = useState<PaymentMethod>('card');
  const [card, setCard] = useState({ number: '', expiry: '', cvv: '', name: '' });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const formatCardNumber = (val: string) =>
    val.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim();
  const formatExpiry = (val: string) =>
    val.replace(/\D/g, '').slice(0, 4).replace(/^(.{2})(.+)/, '$1/$2');

  const validate = () => {
    const e: Record<string, string> = {};
    if (method === 'card') {
      if (card.number.replace(/\s/g, '').length < 16) e.number = 'Numéro invalide';
      if (card.expiry.length < 5) e.expiry = 'Date invalide';
      if (card.cvv.length < 3) e.cvv = 'CVV invalide';
      if (!card.name.trim()) e.name = 'Nom requis';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handlePay = async () => {
    if (!validate()) return;
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1500));
    await clearCart();
    toast.success('Paiement accepté !');
    navigate('/tracking');
  };

  const methods: { id: PaymentMethod; label: string; icon: string }[] = [
    { id: 'card', label: 'Carte bancaire', icon: '💳' },
    { id: 'paypal', label: 'PayPal', icon: '🅿️' },
    { id: 'apple', label: 'Apple Pay', icon: '🍎' },
    { id: 'google', label: 'Google Pay', icon: '🌐' },
  ];

  return (
    <div className="min-h-dvh pb-36" style={{ background: 'var(--bg)' }}>
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-md px-5 pt-12 pb-4 flex items-center gap-3 border-b border-gray-100">
        <button onClick={() => navigate(-1)} className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center">
          <ArrowLeft size={18} />
        </button>
        <h1 className="text-lg font-extrabold text-gray-900">Paiement</h1>
        <div className="ml-auto flex items-center gap-1 text-xs text-emerald-600 font-semibold">
          <Lock size={12} />
          Sécurisé
        </div>
      </div>

      {/* Order summary */}
      <div className="mx-5 mt-4 p-4 bg-white rounded-2xl shadow-sm">
        <h3 className="text-sm font-bold text-gray-900 mb-3">Récapitulatif</h3>
        <div className="space-y-3 max-h-36 overflow-y-auto">
          {items.map((item) => (
            <div key={item.id} className="flex items-center gap-3">
              <img src={item.image} alt={item.name} className="w-12 h-12 object-cover rounded-lg shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-gray-800 truncate">{item.name}</p>
                <p className="text-xs text-gray-400">x{item.quantity} · Taille {item.size}</p>
              </div>
              <span className="text-sm font-bold" style={{ color: '#0066FF' }}>
                {(item.price * item.quantity).toFixed(2)}€
              </span>
            </div>
          ))}
        </div>
        <div className="border-t border-gray-100 mt-3 pt-3 space-y-1">
          <div className="flex justify-between text-xs text-gray-500">
            <span>Sous-total</span><span>{subtotal.toFixed(2)}€</span>
          </div>
          <div className="flex justify-between text-xs text-gray-500">
            <span>Livraison</span><span>{deliveryFee.toFixed(2)}€</span>
          </div>
          <div className="flex justify-between text-sm font-extrabold">
            <span>Total</span>
            <span style={{ color: '#0066FF' }}>{total.toFixed(2)}€</span>
          </div>
        </div>
      </div>

      {/* Delivery address */}
      {defaultAddress && (
        <div className="mx-5 mt-3 p-4 bg-white rounded-2xl shadow-sm">
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-2">
              <MapPin size={15} style={{ color: '#0066FF' }} />
              <span className="text-sm font-bold text-gray-900">Livraison à</span>
            </div>
            <button onClick={() => navigate('/cart')} className="text-xs" style={{ color: '#0066FF' }}>
              <ChevronRight size={14} />
            </button>
          </div>
          <p className="text-xs text-gray-600">{defaultAddress.street}, {defaultAddress.postal_code} {defaultAddress.city}</p>
        </div>
      )}

      {/* Payment methods */}
      <div className="mx-5 mt-4">
        <h3 className="text-sm font-bold text-gray-900 mb-3">Mode de paiement</h3>
        <div className="grid grid-cols-2 gap-2 mb-4">
          {methods.map((m) => (
            <button
              key={m.id}
              onClick={() => setMethod(m.id)}
              className={`p-3 rounded-2xl border-2 flex items-center gap-2 text-sm font-semibold transition-all ${
                method === m.id ? 'border-blue-500 bg-blue-50' : 'border-gray-200 bg-white'
              }`}
            >
              <span>{m.icon}</span>
              <span className={method === m.id ? 'text-blue-700' : 'text-gray-600'}>{m.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Card form */}
      {method === 'card' && (
        <div className="mx-5 space-y-3">
          <div>
            <input
              type="text"
              placeholder="Nom sur la carte"
              value={card.name}
              onChange={(e) => setCard((c) => ({ ...c, name: e.target.value }))}
              className={`w-full px-4 py-3 rounded-xl border-2 text-sm outline-none transition-colors ${errors.name ? 'border-red-400' : 'border-gray-200 focus:border-blue-400'}`}
            />
            {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
          </div>
          <div>
            <div className={`flex items-center gap-2 px-4 py-3 rounded-xl border-2 ${errors.number ? 'border-red-400' : 'border-gray-200 focus-within:border-blue-400'} bg-white`}>
              <CreditCard size={16} className="text-gray-400 shrink-0" />
              <input
                type="text"
                placeholder="1234 5678 9012 3456"
                value={card.number}
                onChange={(e) => setCard((c) => ({ ...c, number: formatCardNumber(e.target.value) }))}
                className="flex-1 text-sm outline-none bg-transparent"
                inputMode="numeric"
              />
            </div>
            {errors.number && <p className="text-xs text-red-500 mt-1">{errors.number}</p>}
          </div>
          <div className="flex gap-3">
            <div className="flex-1">
              <input
                type="text"
                placeholder="MM/AA"
                value={card.expiry}
                onChange={(e) => setCard((c) => ({ ...c, expiry: formatExpiry(e.target.value) }))}
                className={`w-full px-4 py-3 rounded-xl border-2 text-sm outline-none ${errors.expiry ? 'border-red-400' : 'border-gray-200 focus:border-blue-400'}`}
                inputMode="numeric"
              />
              {errors.expiry && <p className="text-xs text-red-500 mt-1">{errors.expiry}</p>}
            </div>
            <div className="flex-1">
              <input
                type="text"
                placeholder="CVV"
                value={card.cvv}
                maxLength={4}
                onChange={(e) => setCard((c) => ({ ...c, cvv: e.target.value.replace(/\D/g, '') }))}
                className={`w-full px-4 py-3 rounded-xl border-2 text-sm outline-none ${errors.cvv ? 'border-red-400' : 'border-gray-200 focus:border-blue-400'}`}
                inputMode="numeric"
              />
              {errors.cvv && <p className="text-xs text-red-500 mt-1">{errors.cvv}</p>}
            </div>
          </div>
        </div>
      )}

      {(method === 'paypal' || method === 'apple' || method === 'google') && (
        <div className="mx-5 p-6 bg-white rounded-2xl flex items-center justify-center text-4xl">
          {methods.find((m) => m.id === method)?.icon}
        </div>
      )}

      {/* CTA */}
      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] px-5 pb-8 pt-4 bg-white/95 backdrop-blur-md border-t border-gray-100">
        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={handlePay}
          disabled={loading}
          className="w-full py-4 rounded-2xl text-white font-extrabold text-base flex items-center justify-center gap-2 disabled:opacity-70"
          style={{ background: loading ? '#94a3b8' : 'linear-gradient(135deg, #0066FF, #00AEEF)' }}
        >
          {loading ? (
            <>
              <div className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              Traitement...
            </>
          ) : (
            <>
              <Lock size={18} />
              Payer {total.toFixed(2)}€
            </>
          )}
        </motion.button>
      </div>
    </div>
  );
}
