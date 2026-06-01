import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Eye, EyeOff, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { toast } from 'sonner';
import AppLogo from '../components/AppLogo';

export default function Login() {
  const navigate = useNavigate();
  const { session, signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (session) navigate('/');
  }, [session, navigate]);

  const handleLogin = async () => {
    if (!email || !password) {
      toast.error('Remplissez tous les champs');
      return;
    }
    setLoading(true);
    try {
      await signIn({ email, password });
      toast.success('Connexion réussie !');
      navigate('/');
    } catch (err) {
      const msg = (err as Error).message ?? 'Identifiants incorrects';
      toast.error(msg.includes('Invalid login') ? 'Identifiants incorrects' : msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-dvh flex flex-col px-5 pb-10" style={{ background: 'var(--bg)' }}>
      <div className="pt-12 mb-8">
        <button onClick={() => navigate(-1)} className="w-9 h-9 rounded-full bg-white flex items-center justify-center shadow-sm">
          <ArrowLeft size={18} />
        </button>
      </div>

      {/* Logo */}
      <div className="text-center mb-8">
        <div className="flex justify-center mb-3">
          <AppLogo size={72} />
        </div>
        <h1 className="text-2xl font-black text-gray-900">Hoog Dress</h1>
        <p className="text-sm text-gray-500 mt-1">Mode express à Toulouse</p>
      </div>

      <div className="space-y-4">
        <div>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-4 rounded-2xl border-2 border-gray-200 focus:border-blue-400 text-sm outline-none bg-white"
            autoComplete="email"
          />
        </div>

        <div className="relative">
          <input
            type={showPw ? 'text' : 'password'}
            placeholder="Mot de passe"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
            className="w-full px-4 py-4 rounded-2xl border-2 border-gray-200 focus:border-blue-400 text-sm outline-none bg-white pr-12"
            autoComplete="current-password"
          />
          <button
            onClick={() => setShowPw(!showPw)}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
          >
            {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>

        <button className="text-sm font-semibold self-end" style={{ color: '#0066FF' }}>
          Mot de passe oublié ?
        </button>

        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={handleLogin}
          disabled={loading}
          className="w-full py-4 rounded-2xl text-white font-extrabold text-base disabled:opacity-60 flex items-center justify-center gap-2"
          style={{ background: loading ? '#94a3b8' : 'linear-gradient(135deg, #0066FF, #00AEEF)' }}
        >
          {loading && <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />}
          Se connecter
        </motion.button>

        <div className="flex items-center gap-3">
          <div className="flex-1 h-px bg-gray-200" />
          <span className="text-xs text-gray-400">ou</span>
          <div className="flex-1 h-px bg-gray-200" />
        </div>

        <div className="flex gap-3">
          <button className="flex-1 py-3 rounded-2xl border-2 border-gray-200 bg-white flex items-center justify-center gap-2 text-sm font-semibold text-gray-700">
            Apple
          </button>
          <button className="flex-1 py-3 rounded-2xl border-2 border-gray-200 bg-white flex items-center justify-center gap-2 text-sm font-semibold text-gray-700">
            Google
          </button>
        </div>
      </div>

      <p className="text-center text-sm text-gray-500 mt-8">
        Pas de compte ?{' '}
        <button onClick={() => navigate('/signup/step1')} className="font-bold" style={{ color: '#0066FF' }}>
          Créer un compte
        </button>
      </p>
    </div>
  );
}
