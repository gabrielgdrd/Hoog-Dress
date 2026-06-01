import { useState } from 'react';
import { motion } from 'motion/react';
import { Search, Bell, ShoppingBag, Clock, Star } from 'lucide-react';
import { useNavigate } from 'react-router';
import { useShops } from '../hooks/useShops';
import SkeletonLoader from '../components/SkeletonLoader';
import { toast } from 'sonner';

// ── Empty-state SVG illustration ─────────────────────────────────
function EmptyIllustration() {
  return (
    <svg width="140" height="120" viewBox="0 0 140 120" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Store front */}
      <rect x="20" y="40" width="100" height="68" rx="8" fill="#EEF4FF" />
      <rect x="20" y="30" width="100" height="18" rx="4" fill="#DBEAFE" />
      {/* Door */}
      <rect x="54" y="72" width="32" height="36" rx="6" fill="#BFDBFE" />
      <circle cx="81" cy="90" r="2.5" fill="#93C5FD" />
      {/* Windows */}
      <rect x="28" y="52" width="20" height="14" rx="4" fill="#BFDBFE" />
      <rect x="92" y="52" width="20" height="14" rx="4" fill="#BFDBFE" />
      {/* Awning stripes */}
      <path d="M24 30 L116 30" stroke="#93C5FD" strokeWidth="2" strokeLinecap="round" />
      {/* Sign */}
      <rect x="48" y="10" width="44" height="16" rx="8" fill="#DBEAFE" />
      <rect x="68" y="26" width="4" height="6" fill="#DBEAFE" />
      {/* Stars / sparkles */}
      <circle cx="18" cy="20" r="3" fill="#BFDBFE" opacity="0.6" />
      <circle cx="122" cy="15" r="2" fill="#C4B5FD" opacity="0.6" />
      <circle cx="130" cy="55" r="3.5" fill="#BFDBFE" opacity="0.5" />
      <circle cx="10" cy="70" r="2.5" fill="#C4B5FD" opacity="0.5" />
    </svg>
  );
}

// ── Component ─────────────────────────────────────────────────────
const CATEGORIES = ['Tous', 'Sneakers', 'Femme', 'Homme', 'Sport', 'Denim', 'Streetwear'];

export default function Explore() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('Tous');

  const { shops, loading } = useShops();

  const filtered = shops.filter((s) => {
    const matchQ = !query || s.name.toLowerCase().includes(query.toLowerCase());
    const matchC = category === 'Tous' || (s.categories ?? []).includes(category);
    return matchQ && matchC;
  });

  const handleNotify = () => {
    toast.success('Vous serez parmi les premiers informés ! 🎉');
  };

  return (
    <div style={{ minHeight: '100svh', background: '#F8FAFC' }}>

      {/* ── Header ───────────────────────────────────────────────── */}
      <div style={{
        position: 'sticky', top: 0, zIndex: 20,
        background: 'rgba(248,250,252,0.92)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        padding: '48px 20px 16px',
        borderBottom: '1px solid rgba(226,232,240,0.6)',
      }}>
        <h1 style={{ fontSize: 26, fontWeight: 900, color: '#0F172A', letterSpacing: '-0.025em', margin: '0 0 14px' }}>
          Boutiques
        </h1>

        {/* Search bar */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 10,
          background: '#FFFFFF', borderRadius: 16, padding: '12px 16px',
          border: '1.5px solid rgba(226,232,240,0.8)',
          boxShadow: '0 2px 12px rgba(15,23,42,0.04)',
        }}>
          <Search size={16} style={{ color: '#94A3B8', flexShrink: 0 }} />
          <input
            type="text"
            placeholder="Rechercher une boutique…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{
              flex: 1, border: 'none', outline: 'none', background: 'transparent',
              fontSize: 14, fontWeight: 500, color: '#0F172A', fontFamily: 'inherit',
            }}
          />
        </div>

        {/* Category filters */}
        <div style={{
          display: 'flex', gap: 8, marginTop: 12, overflowX: 'auto',
          paddingBottom: 2, scrollbarWidth: 'none',
        }}>
          {CATEGORIES.map((cat) => (
            <motion.button
              key={cat}
              whileTap={{ scale: 0.93 }}
              onClick={() => setCategory(cat)}
              style={{
                flexShrink: 0, padding: '7px 14px', borderRadius: 12, border: 'none',
                cursor: 'pointer', fontSize: 13, fontWeight: 700, fontFamily: 'inherit',
                background: category === cat ? '#0066FF' : '#FFFFFF',
                color: category === cat ? '#FFFFFF' : '#64748B',
                boxShadow: category === cat ? '0 4px 12px rgba(0,102,255,0.25)' : '0 1px 4px rgba(15,23,42,0.06)',
              }}
            >
              {cat}
            </motion.button>
          ))}
        </div>
      </div>

      {/* ── Content ──────────────────────────────────────────────── */}
      <div style={{ padding: '24px 20px 120px' }}>
        {loading ? (
          <SkeletonLoader type="shop" />

        ) : filtered.length > 0 ? (
          /* Shop cards when data exists */
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {filtered.map((shop) => (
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
                {/* Banner */}
                <div style={{
                  height: 100,
                  background: shop.cover_color ?? '#1A1A1A',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  {shop.banner_url
                    ? <img src={shop.banner_url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    : <ShoppingBag size={32} style={{ color: 'rgba(255,255,255,0.4)' }} />
                  }
                </div>
                <div style={{ padding: '16px 18px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <h3 style={{ fontSize: 16, fontWeight: 800, color: '#0F172A', margin: 0 }}>{shop.name}</h3>
                      <p style={{ fontSize: 13, color: '#64748B', margin: '4px 0 0' }}>{shop.description}</p>
                    </div>
                    <div style={{
                      background: '#F0FDF4', borderRadius: 10, padding: '4px 10px',
                      display: 'flex', alignItems: 'center', gap: 4,
                    }}>
                      <span style={{ fontSize: 13, fontWeight: 700, color: '#16A34A' }}>★ {shop.rating}</span>
                    </div>
                  </div>
                  <div style={{ marginTop: 10, display: 'flex', gap: 8 }}>
                    <span style={{
                      fontSize: 12, fontWeight: 600, color: '#0066FF',
                      background: '#EEF4FF', padding: '3px 10px', borderRadius: 8,
                    }}>
                      {shop.delivery_min}–{shop.delivery_max} min
                    </span>
                    <span style={{
                      fontSize: 12, fontWeight: 600, color: '#64748B',
                      background: '#F1F5F9', padding: '3px 10px', borderRadius: 8,
                    }}>
                      Livraison gratuite
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

        ) : (
          /* ── Premium empty state ── */
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center',
              textAlign: 'center', paddingTop: 60, paddingBottom: 40,
            }}
          >
            <EmptyIllustration />

            <h2 style={{
              marginTop: 28, fontSize: 22, fontWeight: 900,
              color: '#0F172A', letterSpacing: '-0.02em', lineHeight: 1.2,
            }}>
              {query
                ? `Aucun résultat pour "${query}"`
                : 'Aucune boutique disponible'}
            </h2>

            <p style={{
              marginTop: 10, fontSize: 14, color: '#64748B',
              lineHeight: 1.7, maxWidth: 280,
            }}>
              {query
                ? 'Essayez avec un autre nom ou explorez toutes les boutiques.'
                : 'Nous sélectionnons actuellement nos premiers partenaires à Toulouse.'}
            </p>

            {!query && (
              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={handleNotify}
                style={{
                  marginTop: 28, display: 'inline-flex', alignItems: 'center', gap: 8,
                  padding: '14px 28px', borderRadius: 18, border: 'none', cursor: 'pointer',
                  background: 'linear-gradient(135deg, #0066FF, #3B82F6)',
                  color: '#FFFFFF', fontSize: 15, fontWeight: 800,
                  boxShadow: '0 8px 24px rgba(0,102,255,0.3)',
                }}
              >
                <Bell size={16} strokeWidth={2.2} />
                Me prévenir du lancement
              </motion.button>
            )}

            {/* Decorative tags */}
            {!query && (
              <div style={{ marginTop: 36, display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
                {['Mode', 'Streetwear', 'Sneakers', 'Femme', 'Homme', 'Sport'].map((tag) => (
                  <span key={tag} style={{
                    fontSize: 12, fontWeight: 600, color: '#94A3B8',
                    background: '#FFFFFF', padding: '6px 14px', borderRadius: 10,
                    border: '1px solid rgba(226,232,240,0.8)',
                  }}>
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </div>

    </div>
  );
}
