import { motion } from 'motion/react';
import { useNavigate } from 'react-router';
import { Bell, Compass, Clock, ShoppingBag, Star } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useShops } from '../hooks/useShops';
import { toast } from 'sonner';

// ── Empty-state illustration ──────────────────────────────────────
function ComingSoonIllustration() {
  return (
    <svg width="160" height="130" viewBox="0 0 160 130" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Back store */}
      <rect x="45" y="48" width="80" height="64" rx="8" fill="#DBEAFE" opacity="0.6" />
      <rect x="45" y="36" width="80" height="16" rx="4" fill="#BFDBFE" opacity="0.6" />
      {/* Front store */}
      <rect x="20" y="52" width="90" height="60" rx="8" fill="#EEF4FF" />
      <rect x="20" y="40" width="90" height="16" rx="5" fill="#DBEAFE" />
      {/* Door */}
      <rect x="48" y="76" width="34" height="36" rx="6" fill="#BFDBFE" />
      <circle cx="77" cy="94" r="2.5" fill="#93C5FD" />
      {/* Windows */}
      <rect x="28" y="56" width="22" height="14" rx="4" fill="#BFDBFE" />
      <rect x="76" y="56" width="22" height="14" rx="4" fill="#BFDBFE" />
      {/* Awning */}
      <path d="M24 40 L106 40" stroke="#93C5FD" strokeWidth="1.5" strokeLinecap="round" />
      {/* Clock on sign */}
      <circle cx="130" cy="30" r="16" fill="#EEF4FF" />
      <circle cx="130" cy="30" r="12" fill="white" stroke="#BFDBFE" strokeWidth="1.5" />
      <path d="M130 24 L130 30 L135 30" stroke="#3B82F6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      {/* Stars */}
      <circle cx="15" cy="25" r="3" fill="#BFDBFE" opacity="0.7" />
      <circle cx="148" cy="58" r="4" fill="#C4B5FD" opacity="0.5" />
      <circle cx="12" cy="80" r="2.5" fill="#BFDBFE" opacity="0.5" />
      {/* Sparkles */}
      <path d="M140 10 L141.5 13 L145 14.5 L141.5 16 L140 19 L138.5 16 L135 14.5 L138.5 13 Z" fill="#BFDBFE" opacity="0.8" />
    </svg>
  );
}

// ── Component ─────────────────────────────────────────────────────
export default function Home() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { shops, loading } = useShops();

  const hasShops = !loading && shops.length > 0;

  const handleNotify = () => {
    toast.success('Parfait ! Vous serez parmi les premiers informés 🎉', {
      duration: 3000,
    });
  };

  // ── When shops exist → show them ────────────────────────────────
  if (hasShops) {
    return (
      <div style={{ minHeight: '100svh', background: '#F8FAFC' }}>
        {/* Header */}
        <div style={{ padding: '48px 20px 16px', background: '#FFFFFF', borderBottom: '1px solid rgba(226,232,240,0.6)' }}>
          <p style={{ fontSize: 13, color: '#94A3B8', fontWeight: 500 }}>Bonjour{user?.firstname ? ` ${user.firstname}` : ''} 👋</p>
          <h1 style={{ fontSize: 24, fontWeight: 900, color: '#0F172A', marginTop: 2, letterSpacing: '-0.02em' }}>
            Que cherchez-vous ?
          </h1>
        </div>
        {/* Shop list — populated when partners come */}
        <div style={{ padding: '16px 20px 100px', display: 'flex', flexDirection: 'column', gap: 16 }}>
          {shops.map((shop) => (
            <motion.div
              key={shop.id}
              whileTap={{ scale: 0.98 }}
              onClick={() => navigate(`/shop/${shop.slug}`)}
              style={{
                background: '#FFFFFF', borderRadius: 24, overflow: 'hidden',
                boxShadow: '0 2px 16px rgba(15,23,42,0.06)',
                border: '1px solid rgba(226,232,240,0.6)',
                cursor: 'pointer',
              }}
            >
              <div style={{
                height: 100, background: shop.cover_color ?? '#1A1A1A',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                {shop.banner_url
                  ? <img src={shop.banner_url} alt={shop.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  : <ShoppingBag size={32} style={{ color: 'rgba(255,255,255,0.4)' }} />
                }
              </div>
              <div style={{ padding: '16px 18px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <h3 style={{ fontSize: 16, fontWeight: 800, color: '#0F172A', margin: 0 }}>{shop.name}</h3>
                    <p style={{ fontSize: 13, color: '#64748B', margin: '4px 0 0', lineHeight: 1.4 }}>{shop.description}</p>
                  </div>
                  <div style={{
                    background: '#F0FDF4', borderRadius: 10, padding: '4px 10px',
                    display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0,
                  }}>
                    <Star size={11} fill="#16A34A" style={{ color: '#16A34A' }} />
                    <span style={{ fontSize: 12, fontWeight: 700, color: '#16A34A' }}>{shop.rating}</span>
                  </div>
                </div>
                <div style={{ marginTop: 10, display: 'flex', gap: 8 }}>
                  <span style={{
                    fontSize: 12, fontWeight: 600, color: '#0066FF',
                    background: '#EEF4FF', padding: '3px 10px', borderRadius: 8,
                    display: 'flex', alignItems: 'center', gap: 4,
                  }}>
                    <Clock size={10} /> {shop.delivery_min}–{shop.delivery_max} min
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    );
  }

  // ── Empty state : boutiques pas encore là ───────────────────────
  return (
    <div style={{ minHeight: '100svh', background: '#F8FAFC', display: 'flex', flexDirection: 'column' }}>

      {/* Header */}
      <div style={{ padding: '52px 20px 20px', background: '#FFFFFF', borderBottom: '1px solid rgba(226,232,240,0.5)' }}>
        <p style={{ fontSize: 13, color: '#94A3B8', fontWeight: 500, margin: 0 }}>
          Bonjour{user?.firstname ? ` ${user.firstname}` : ''} 👋
        </p>
        <h1 style={{
          fontSize: 22, fontWeight: 900, color: '#0F172A',
          marginTop: 4, letterSpacing: '-0.02em', lineHeight: 1.2,
        }}>
          Hoog Dress
        </h1>
      </div>

      {/* Main empty content */}
      <div style={{
        flex: 1, display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        padding: '40px 32px 120px', textAlign: 'center',
      }}>
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
          style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}
        >
          {/* Illustration */}
          <ComingSoonIllustration />

          {/* Text */}
          <h2 style={{
            marginTop: 28, fontSize: 24, fontWeight: 900,
            color: '#0F172A', letterSpacing: '-0.025em', lineHeight: 1.2,
          }}>
            Les boutiques<br />arrivent bientôt
          </h2>

          <p style={{
            marginTop: 12, fontSize: 15, color: '#64748B',
            lineHeight: 1.7, maxWidth: 270,
          }}>
            Nos partenaires sont en cours d'intégration.
          </p>

          {/* CTAs */}
          <div style={{ marginTop: 36, display: 'flex', flexDirection: 'column', gap: 12, width: '100%', maxWidth: 320 }}>
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={handleNotify}
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                padding: '16px 24px', borderRadius: 18, border: 'none', cursor: 'pointer',
                background: 'linear-gradient(135deg, #0066FF, #3B82F6)',
                color: '#FFFFFF', fontSize: 15, fontWeight: 800,
                boxShadow: '0 8px 24px rgba(0,102,255,0.28)',
                width: '100%',
              }}
            >
              <Bell size={17} strokeWidth={2.2} />
              Me prévenir du lancement
            </motion.button>

            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={() => navigate('/explore')}
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                padding: '16px 24px', borderRadius: 18, cursor: 'pointer',
                background: '#FFFFFF',
                border: '1.5px solid rgba(226,232,240,0.9)',
                color: '#475569', fontSize: 15, fontWeight: 700,
                width: '100%',
              }}
            >
              <Compass size={17} strokeWidth={2} />
              Découvrir l'application
            </motion.button>
          </div>

          {/* Badges */}
          <div style={{ marginTop: 40, display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
            {['Livraison < 1h', 'Suivi en direct', 'Mode premium'].map((tag) => (
              <span key={tag} style={{
                fontSize: 12, fontWeight: 600, color: '#94A3B8',
                background: '#FFFFFF', padding: '6px 14px', borderRadius: 10,
                border: '1px solid rgba(226,232,240,0.8)',
              }}>
                {tag}
              </span>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
