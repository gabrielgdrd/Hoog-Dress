import { motion } from 'motion/react';
import { useNavigate } from 'react-router';
import { User, MapPin, ShoppingBag, Star, LogOut, ChevronRight, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useAddresses } from '../hooks/useAddresses';
import { useOrders } from '../hooks/useOrders';
import { toast } from 'sonner';

export default function Profile() {
  const navigate = useNavigate();
  const { user, session, signOut } = useAuth();
  const { addresses } = useAddresses(user?.id ?? null);
  const { orders } = useOrders(user?.id ?? null);

  const handleLogout = async () => {
    await signOut();
    toast.success('Déconnexion réussie');
    navigate('/login');
  };

  if (!session) {
    return (
      <div className="flex flex-col items-center justify-center h-dvh px-8 text-center" style={{ background: 'var(--bg)' }}>
        <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
          <User size={28} className="text-gray-400" />
        </div>
        <h2 className="text-xl font-extrabold text-gray-900 mb-2">Mon profil</h2>
        <p className="text-sm text-gray-500 mb-6">Connectez-vous pour accéder à votre compte</p>
        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={() => navigate('/login')}
          className="px-8 py-4 rounded-2xl text-white font-bold"
          style={{ background: 'linear-gradient(135deg, #0066FF, #00AEEF)' }}
        >
          Se connecter
        </motion.button>
        <button onClick={() => navigate('/signup/step1')} className="mt-4 text-sm font-semibold" style={{ color: '#0066FF' }}>
          Créer un compte
        </button>
      </div>
    );
  }

  const memberSince = user?.created_at
    ? new Date(user.created_at).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })
    : '';

  const menuItems = [
    { icon: MapPin, label: 'Mes adresses', sub: `${addresses.length} adresse(s)`, path: '/addresses' },
    { icon: ShoppingBag, label: 'Mes commandes', sub: `${orders.length} commande(s)`, path: '/orders' },
    { icon: Star, label: 'Points fidélité', sub: `${user?.loyalty_points ?? 0} pts`, path: '/account' },
  ];

  return (
    <div className="min-h-dvh pb-24" style={{ background: 'var(--bg)' }}>
      <div className="px-5 pt-12 pb-4 bg-white border-b border-gray-100 flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center">
          <ArrowLeft size={18} />
        </button>
        <h1 className="text-lg font-extrabold text-gray-900">Mon compte</h1>
      </div>

      {/* User card */}
      <div className="mx-5 mt-4 p-5 bg-white rounded-2xl shadow-sm">
        <div className="flex items-center gap-4">
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center text-white text-xl font-black"
            style={{ background: 'linear-gradient(135deg, #0066FF, #00AEEF)' }}
          >
            {user?.firstname?.[0]}{user?.lastname?.[0]}
          </div>
          <div>
            <p className="text-lg font-extrabold text-gray-900">{user?.firstname} {user?.lastname}</p>
            <p className="text-sm text-gray-500">{session?.user?.email}</p>
            {memberSince && (
              <p className="text-xs text-gray-400 mt-0.5">Membre depuis {memberSince}</p>
            )}
          </div>
        </div>
      </div>

      {/* Menu */}
      <div className="mx-5 mt-4 bg-white rounded-2xl shadow-sm overflow-hidden">
        {menuItems.map((item, i) => {
          const Icon = item.icon;
          return (
            <button
              key={i}
              onClick={() => navigate(item.path)}
              className={`w-full flex items-center gap-4 px-5 py-4 ${i < menuItems.length - 1 ? 'border-b border-gray-50' : ''}`}
            >
              <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center">
                <Icon size={17} style={{ color: '#0066FF' }} />
              </div>
              <div className="flex-1 text-left">
                <p className="text-sm font-semibold text-gray-900">{item.label}</p>
                <p className="text-xs text-gray-400">{item.sub}</p>
              </div>
              <ChevronRight size={16} className="text-gray-300" />
            </button>
          );
        })}
      </div>

      {/* Logout */}
      <div className="mx-5 mt-4">
        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={handleLogout}
          className="w-full py-4 rounded-2xl border-2 border-red-100 bg-red-50 flex items-center justify-center gap-2 text-sm font-bold text-red-500"
        >
          <LogOut size={18} />
          Se déconnecter
        </motion.button>
      </div>
    </div>
  );
}
