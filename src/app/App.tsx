import { useState } from 'react';
import { BrowserRouter, Routes, Route, useLocation, useNavigate, Navigate } from 'react-router';
import { Toaster } from 'sonner';
import { AnimatePresence } from 'motion/react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider, useCart } from './context/CartContext';
import { motion } from 'motion/react';

import SplashScreen from './screens/SplashScreen';
import Home from './screens/Home';
import Explore from './screens/Explore';
import Shop from './screens/Shop';
import Product from './screens/Product';
import Cart from './screens/Cart';
import Payment from './screens/Payment';
import Tracking from './screens/Tracking';
import Login from './screens/Login';
import SignupStep1 from './screens/SignupStep1';
import SignupStep2 from './screens/SignupStep2';
import SignupStep3 from './screens/SignupStep3';
import SignupSuccess from './screens/SignupSuccess';
import Profile from './screens/Profile';
import Addresses from './screens/Addresses';

import { Home as HomeIcon, Search, ShoppingBag, User } from 'lucide-react';

// ── Routes that don't show the bottom nav ─────────────────────────
const NO_NAV = ['/login', '/signup', '/tracking', '/payment'];

// ── ProtectedRoute: redirect to /login if not authenticated ───────
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { session, loading } = useAuth();

  if (loading) {
    return (
      <div style={{
        position: 'fixed', inset: 0, background: '#F8FAFC',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <div style={{
          width: 32, height: 32, borderRadius: '50%',
          border: '3px solid rgba(0,102,255,0.2)',
          borderTopColor: '#0066FF',
          animation: 'spin 0.7s linear infinite',
        }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (!session) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

// ── Bottom navigation ─────────────────────────────────────────────
function BottomNav() {
  const location = useLocation();
  const navigate = useNavigate();
  const { totalItems } = useCart();
  const path = location.pathname;

  if (NO_NAV.some((p) => path.startsWith(p))) return null;

  const tabs = [
    { icon: HomeIcon, label: 'Accueil',  path: '/' },
    { icon: Search,   label: 'Explorer', path: '/explore' },
    { icon: ShoppingBag, label: 'Panier', path: '/cart', badge: totalItems },
    { icon: User,     label: 'Profil',   path: '/profile' },
  ];

  return (
    <div style={{
      position: 'fixed', bottom: 16, left: '50%', transform: 'translateX(-50%)',
      width: 'calc(100% - 32px)', maxWidth: 398, zIndex: 40,
    }}>
      <div
        style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-around',
          padding: '8px',
          borderRadius: 28,
          background: 'rgba(255,255,255,0.92)',
          backdropFilter: 'blur(24px)',
          WebkitBackdropFilter: 'blur(24px)',
          boxShadow: '0 8px 40px rgba(0,0,0,0.12), inset 0 0 0 1px rgba(255,255,255,0.7)',
          border: '1px solid rgba(226,232,240,0.6)',
        }}
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = tab.path === '/' ? path === '/' : path.startsWith(tab.path);
          return (
            <motion.button
              key={tab.path}
              whileTap={{ scale: 0.85 }}
              onClick={() => navigate(tab.path)}
              style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2,
                padding: '8px 20px', borderRadius: 20, position: 'relative',
                background: isActive ? 'linear-gradient(135deg, #EEF4FF, #E0F2FF)' : 'transparent',
                border: 'none', cursor: 'pointer', transition: 'background 0.2s',
              }}
            >
              <div style={{ position: 'relative' }}>
                <Icon
                  size={22}
                  strokeWidth={isActive ? 2.5 : 1.8}
                  style={{
                    color: isActive ? '#0066FF' : '#94A3B8',
                    filter: isActive ? 'drop-shadow(0 0 6px rgba(0,102,255,0.4))' : 'none',
                  }}
                />
                {tab.badge !== undefined && tab.badge > 0 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    style={{
                      position: 'absolute', top: -8, right: -8,
                      width: 18, height: 18, borderRadius: '50%',
                      background: '#FF6B35', color: '#FFFFFF',
                      fontSize: 9, fontWeight: 900,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}
                  >
                    {tab.badge > 9 ? '9+' : tab.badge}
                  </motion.span>
                )}
              </div>
              <span style={{
                fontSize: 10, fontWeight: 700,
                color: isActive ? '#0066FF' : '#94A3B8',
              }}>
                {tab.label}
              </span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

// ── Main app routes ───────────────────────────────────────────────
function AppInner() {
  return (
    <>
      <Routes>
        {/* ── Public (no auth required) ── */}
        <Route path="/login"           element={<Login />} />
        <Route path="/signup/step1"    element={<SignupStep1 />} />
        <Route path="/signup/step2"    element={<SignupStep2 />} />
        <Route path="/signup/step3"    element={<SignupStep3 />} />
        <Route path="/signup/success"  element={<SignupSuccess />} />

        {/* ── Protected (auth required) ── */}
        <Route path="/"                element={<ProtectedRoute><Home /></ProtectedRoute>} />
        <Route path="/explore"         element={<ProtectedRoute><Explore /></ProtectedRoute>} />
        <Route path="/shop/:shopSlug"  element={<ProtectedRoute><Shop /></ProtectedRoute>} />
        <Route path="/product/:productId" element={<ProtectedRoute><Product /></ProtectedRoute>} />
        <Route path="/cart"            element={<ProtectedRoute><Cart /></ProtectedRoute>} />
        <Route path="/payment"         element={<ProtectedRoute><Payment /></ProtectedRoute>} />
        <Route path="/tracking/:orderId" element={<ProtectedRoute><Tracking /></ProtectedRoute>} />
        <Route path="/tracking"        element={<ProtectedRoute><Tracking /></ProtectedRoute>} />
        <Route path="/profile"         element={<ProtectedRoute><Profile /></ProtectedRoute>} />
        <Route path="/addresses"       element={<ProtectedRoute><Addresses /></ProtectedRoute>} />

        {/* ── Fallback ── */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <BottomNav />
    </>
  );
}

function CartProviderWithAuth({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  return <CartProvider userId={user?.id ?? null}>{children}</CartProvider>;
}

// ── Root App ──────────────────────────────────────────────────────
export default function App() {
  const [splashDone, setSplashDone] = useState(false);

  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProviderWithAuth>
          <AnimatePresence mode="wait">
            {!splashDone && (
              <SplashScreen key="splash" onDone={() => setSplashDone(true)} />
            )}
          </AnimatePresence>
          {splashDone && <AppInner />}
          <Toaster
            position="top-center"
            toastOptions={{
              style: {
                borderRadius: 16,
                fontFamily: 'Inter, sans-serif',
                fontSize: 13,
                fontWeight: 700,
                boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
              },
            }}
          />
        </CartProviderWithAuth>
      </AuthProvider>
    </BrowserRouter>
  );
}
