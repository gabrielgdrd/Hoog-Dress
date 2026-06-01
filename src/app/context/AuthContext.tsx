import { createContext, useContext, useEffect, useState, useCallback, useRef, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { authService, type SignUpData, type SignInData } from '../services/auth.service';
import { cartService } from '../services/cart.service';
import { addressesService } from '../services/addresses.service';
import type { UserProfile } from '../types/models';

interface AuthContextValue {
  session: Session | null;
  user: UserProfile | null;
  loading: boolean;
  signUp: (data: SignUpData) => Promise<void>;
  signIn: (data: SignInData) => Promise<void>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  // Track which user IDs we've already processed the pending address for
  const pendingAddressSavedFor = useRef<Set<string>>(new Set());

  const loadProfile = useCallback(async (userId: string) => {
    const profile = await authService.getProfile(userId);
    setUser(profile);
  }, []);

  /** Save the pending address from localStorage (set during signup) once per user session. */
  const savePendingAddress = useCallback(async (userId: string) => {
    if (pendingAddressSavedFor.current.has(userId)) return;
    const raw = localStorage.getItem('pending_address');
    if (!raw) return;
    try {
      const addr = JSON.parse(raw);
      if (addr && typeof addr === 'object' && addr.street) {
        await addressesService.addAddress(userId, addr);
        localStorage.removeItem('pending_address');
        pendingAddressSavedFor.current.add(userId);
      }
    } catch {
      // ignore malformed data
    }
  }, []);

  useEffect(() => {
    // Initial session
    authService.getSession().then((sess) => {
      setSession(sess);
      if (sess?.user) {
        loadProfile(sess.user.id)
          .then(() => savePendingAddress(sess.user.id))
          .finally(() => setLoading(false));
      } else {
        setLoading(false);
      }
    }).catch(() => setLoading(false));

    // Subscribe to auth changes
    const { data: { subscription } } = authService.onAuthStateChange(async (sess) => {
      setSession(sess);
      if (sess?.user) {
        await loadProfile(sess.user.id);
        await savePendingAddress(sess.user.id);
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, [loadProfile, savePendingAddress]);

  const signUp = useCallback(async (data: SignUpData) => {
    await authService.signUp(data);
  }, []);

  const signIn = useCallback(async (data: SignInData) => {
    const result = await authService.signIn(data);
    if (result.user) {
      // Merge any guest cart items
      const localRaw = localStorage.getItem('hoog_guest_cart');
      if (localRaw) {
        try {
          const localItems = JSON.parse(localRaw);
          if (Array.isArray(localItems) && localItems.length > 0) {
            await cartService.mergeLocalCart(result.user.id, localItems);
            localStorage.removeItem('hoog_guest_cart');
          }
        } catch {
          // ignore malformed local data
        }
      }
    }
  }, []);

  const signOut = useCallback(async () => {
    await authService.signOut();
    setSession(null);
    setUser(null);
  }, []);

  const refreshProfile = useCallback(async () => {
    if (session?.user) await loadProfile(session.user.id);
  }, [session, loadProfile]);

  return (
    <AuthContext.Provider value={{ session, user, loading, signUp, signIn, signOut, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
