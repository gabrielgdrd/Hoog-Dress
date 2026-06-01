import { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { Phone, MessageCircle, Copy, CheckCircle, Home as HomeIcon, Package, ChefHat, Bike, MapPin } from 'lucide-react';
import { useNavigate, useParams } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { useAddresses } from '../hooks/useAddresses';
import { useOrder } from '../hooks/useOrders';
import { generateCourierStatus } from '../utils/delivery';
import { toast } from 'sonner';

const STEPS = [
  { icon: CheckCircle, label: 'Commande confirmée', done: true },
  { icon: Package, label: 'Préparation en cours', done: true },
  { icon: ChefHat, label: 'Article emballé', done: true },
  { icon: Bike, label: 'Coursier en route', active: true },
  { icon: MapPin, label: 'Arrivée imminente', done: false },
  { icon: HomeIcon, label: 'Livré !', done: false },
];

export default function Tracking() {
  const navigate = useNavigate();
  const { orderId } = useParams<{ orderId?: string }>();
  const { user } = useAuth();
  const { defaultAddress } = useAddresses(user?.id ?? null);
  const { order } = useOrder(orderId ?? null);
  const [timeLeft, setTimeLeft] = useState(38);
  const [codeCopied, setCodeCopied] = useState(false);
  const [distance, setDistance] = useState(1.8);

  const shopCoords = order?.shop && typeof order.shop === 'object' && 'lat' in order.shop && order.shop.lat && order.shop.lng
    ? { lat: order.shop.lat as number, lng: order.shop.lng as number }
    : { lat: 43.6045, lng: 1.444 };

  const customerCoords = defaultAddress?.lat && defaultAddress?.lng
    ? { lat: defaultAddress.lat, lng: defaultAddress.lng }
    : { lat: 43.6047, lng: 1.4442 };

  const courierRef = useRef(generateCourierStatus(shopCoords, customerCoords, 38));
  const courier = courierRef.current;

  const validationCode = order?.validation_code ?? '4782';

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeLeft((t) => Math.max(0, t - 1));
      setDistance((d) => Math.max(0, d - 0.03));
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  const copyCode = () => {
    navigator.clipboard.writeText(validationCode).catch(() => {});
    setCodeCopied(true);
    toast.success('Code copié !');
    setTimeout(() => setCodeCopied(false), 2000);
  };

  return (
    <div className="min-h-dvh pb-24" style={{ background: 'var(--bg)' }}>
      {/* Header */}
      <div className="px-5 pt-12 pb-4 bg-white border-b border-gray-100">
        <h1 className="text-lg font-extrabold text-gray-900">Suivi de livraison</h1>
        <p className="text-xs text-gray-500 mt-0.5">
          Commande #{order?.id?.slice(-6).toUpperCase() ?? Date.now().toString().slice(-6)}
        </p>
      </div>

      {/* Animated route SVG */}
      <div className="mx-5 mt-4 bg-white rounded-3xl p-5 shadow-sm overflow-hidden">
        <div className="relative">
          <svg viewBox="0 0 340 120" className="w-full" style={{ height: 120 }}>
            <motion.path
              d="M 30 60 Q 80 20 140 50 Q 200 80 260 40 Q 300 20 320 60"
              fill="none" stroke="#e2e8f0" strokeWidth="3" strokeLinecap="round"
            />
            <motion.path
              d="M 30 60 Q 80 20 140 50 Q 200 80 260 40 Q 300 20 320 60"
              fill="none" strokeWidth="3" strokeLinecap="round"
              strokeDasharray="300"
              initial={{ strokeDashoffset: 300 }}
              animate={{ strokeDashoffset: 80 }}
              transition={{ duration: 3, ease: 'easeInOut' }}
              style={{ stroke: 'url(#blueGrad)' }}
            />
            <defs>
              <linearGradient id="blueGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#0066FF" />
                <stop offset="100%" stopColor="#00AEEF" />
              </linearGradient>
            </defs>
            <motion.circle cx="30" cy="60" r="10" fill="#0066FF"
              animate={{ r: [10, 13, 10] }} transition={{ duration: 2, repeat: Infinity }} />
            <text x="30" y="64" textAnchor="middle" fontSize="10" fill="white">🏪</text>
            <motion.g
              animate={{ x: [0, 100, 180, 230] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}
            >
              <circle cx="30" cy="60" r="12" fill="#FF6B35" />
              <text x="30" y="65" textAnchor="middle" fontSize="12">🚴</text>
            </motion.g>
            <motion.circle cx="320" cy="60" r="10" fill="#10b981"
              animate={{ r: [10, 13, 10] }} transition={{ duration: 2, repeat: Infinity, delay: 0.5 }} />
            <text x="320" y="64" textAnchor="middle" fontSize="10" fill="white">🏠</text>
          </svg>

          <div className="text-center mt-1">
            <p className="text-2xl font-black" style={{ color: '#0066FF' }}>{timeLeft} min</p>
            <p className="text-xs text-gray-500">Temps estimé d'arrivée</p>
          </div>
        </div>
      </div>

      {/* Courier card */}
      <div className="mx-5 mt-4 bg-white rounded-2xl p-4 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-2xl">
            🚴‍♂️
          </div>
          <div className="flex-1">
            <p className="text-base font-extrabold text-gray-900">{courier.name}</p>
            <p className="text-xs text-gray-500">Vélo électrique · 4.9 · +500 livraisons</p>
            <p className="text-xs font-semibold mt-0.5" style={{ color: '#0066FF' }}>
              {distance.toFixed(1)} km · {timeLeft} min
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => toast.info('Appel en cours...')}
              className="w-10 h-10 rounded-full flex items-center justify-center bg-blue-50"
            >
              <Phone size={16} style={{ color: '#0066FF' }} />
            </button>
            <button
              onClick={() => toast.info('Message en cours...')}
              className="w-10 h-10 rounded-full flex items-center justify-center bg-blue-50"
            >
              <MessageCircle size={16} style={{ color: '#0066FF' }} />
            </button>
          </div>
        </div>

        {defaultAddress && (
          <div className="mt-3 p-3 bg-gray-50 rounded-xl">
            <p className="text-xs text-gray-500">Livraison à</p>
            <p className="text-sm font-semibold text-gray-800">{defaultAddress.street}, {defaultAddress.postal_code} {defaultAddress.city}</p>
          </div>
        )}
      </div>

      {/* Validation code */}
      <div className="mx-5 mt-4 bg-white rounded-2xl p-4 shadow-sm">
        <p className="text-sm font-bold text-gray-900 mb-3">Code de validation</p>
        <div className="flex items-center gap-3 justify-center mb-3">
          {validationCode.split('').map((digit, i) => (
            <div key={i} className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl font-black border-2 border-blue-200 bg-blue-50" style={{ color: '#0066FF' }}>
              {digit}
            </div>
          ))}
        </div>
        <button
          onClick={copyCode}
          className="w-full py-2.5 rounded-xl flex items-center justify-center gap-2 text-sm font-semibold border-2 border-dashed border-blue-200"
          style={{ color: '#0066FF' }}
        >
          <Copy size={15} />
          {codeCopied ? 'Copié !' : 'Copier le code'}
        </button>
        <p className="text-xs text-gray-400 text-center mt-2">Donnez ce code à votre coursier à la livraison</p>
      </div>

      {/* Steps */}
      <div className="mx-5 mt-4 bg-white rounded-2xl p-4 shadow-sm">
        <p className="text-sm font-bold text-gray-900 mb-4">Étapes de livraison</p>
        <div className="space-y-4">
          {STEPS.map((step, i) => {
            const Icon = step.icon;
            const isActive = step.active;
            const isDone = step.done && !step.active;
            return (
              <div key={i} className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                  isDone ? 'bg-emerald-100' : isActive ? 'bg-blue-100' : 'bg-gray-100'
                }`}>
                  {isActive ? (
                    <motion.div animate={{ rotate: 360 }} transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}>
                      <Icon size={15} style={{ color: '#0066FF' }} />
                    </motion.div>
                  ) : (
                    <Icon size={15} style={{ color: isDone ? '#10b981' : '#94a3b8' }} />
                  )}
                </div>
                <p className={`text-sm ${isDone ? 'text-emerald-600 font-semibold' : isActive ? 'font-bold' : 'text-gray-400'}`}
                  style={isActive ? { color: '#0066FF' } : {}}>
                  {step.label}
                </p>
                {isDone && <CheckCircle size={14} className="ml-auto text-emerald-500" />}
              </div>
            );
          })}
        </div>
      </div>

      {/* CTA */}
      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] px-5 pb-8 pt-4 bg-white/95 backdrop-blur-md border-t border-gray-100">
        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={() => navigate('/')}
          className="w-full py-4 rounded-2xl text-white font-extrabold text-base"
          style={{ background: 'linear-gradient(135deg, #0066FF, #00AEEF)' }}
        >
          Retour à l'accueil
        </motion.button>
      </div>
    </div>
  );
}
