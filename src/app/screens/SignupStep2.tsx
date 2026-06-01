import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { useNavigate } from 'react-router';
import { validateEmail, validatePhone, validatePassword } from '../utils/validation';
import { toast } from 'sonner';

type Mode = 'email' | 'phone';

export default function SignupStep2() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>('email');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [shake, setShake] = useState(false);

  const triggerShake = () => {
    setShake(true);
    setTimeout(() => setShake(false), 500);
  };

  const handleNext = () => {
    const errs: Record<string, string> = {};
    const idValidation = mode === 'email' ? validateEmail(identifier) : validatePhone(identifier);
    if (!idValidation.isValid) errs.identifier = idValidation.error || 'Invalide';
    const pwValidation = validatePassword(password);
    if (!pwValidation.isValid) errs.password = pwValidation.error || 'Invalide';
    if (password !== confirm) errs.confirm = 'Les mots de passe ne correspondent pas';
    setErrors(errs);
    if (Object.keys(errs).length > 0) { triggerShake(); return; }

    const step1 = JSON.parse(localStorage.getItem('signup_step1') || '{}');
    if (!step1.firstName) { toast.error('Retournez à l\'étape 1'); navigate('/signup/step1'); return; }

    localStorage.setItem('signup_step2', JSON.stringify({ [mode]: identifier, email: mode === 'email' ? identifier : undefined, phone: mode === 'phone' ? identifier : undefined, password }));
    navigate('/signup/step3');
  };

  return (
    <div className="min-h-dvh flex flex-col px-5 pb-10" style={{ background: 'var(--color-bg)' }}>
      <div className="pt-12 mb-6 flex items-center justify-between">
        <button onClick={() => navigate(-1)} className="w-9 h-9 rounded-full bg-white flex items-center justify-center shadow-sm">
          <ArrowLeft size={18} />
        </button>
        <span className="text-sm text-gray-400 font-semibold">2 / 3</span>
      </div>

      <div className="flex gap-1.5 mb-8">
        {[1, 2, 3].map((n) => (
          <div key={n} className={`flex-1 h-1.5 rounded-full transition-all ${n <= 2 ? 'bg-blue-500' : 'bg-gray-200'}`} />
        ))}
      </div>

      <h1 className="text-2xl font-black text-gray-900 mb-1">Créez votre compte</h1>
      <p className="text-sm text-gray-500 mb-6">Choisissez votre méthode de connexion</p>

      {/* Toggle */}
      <div className="flex bg-gray-100 rounded-xl p-1 mb-6">
        {(['email', 'phone'] as Mode[]).map((m) => (
          <button
            key={m}
            onClick={() => { setMode(m); setIdentifier(''); setErrors({}); }}
            className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all ${mode === m ? 'bg-white shadow text-gray-900' : 'text-gray-500'}`}
          >
            {m === 'email' ? '📧 Email' : '📱 Téléphone'}
          </button>
        ))}
      </div>

      <motion.div
        className="space-y-4"
        animate={{ x: shake ? [-8, 8, -6, 6, -4, 4, 0] : 0 }}
        transition={{ duration: 0.4 }}
      >
        <div>
          <input
            type={mode === 'email' ? 'email' : 'tel'}
            placeholder={mode === 'email' ? 'votre@email.com' : '06 XX XX XX XX'}
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            className={`w-full px-4 py-4 rounded-2xl border-2 text-sm outline-none bg-white transition-colors ${errors.identifier ? 'border-red-400' : 'border-gray-200 focus:border-blue-400'}`}
          />
          {errors.identifier && <p className="text-xs text-red-500 mt-1">{errors.identifier}</p>}
        </div>

        <div className="relative">
          <input
            type={showPw ? 'text' : 'password'}
            placeholder="Mot de passe (min. 8 caractères)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={`w-full px-4 py-4 rounded-2xl border-2 text-sm outline-none bg-white pr-12 transition-colors ${errors.password ? 'border-red-400' : 'border-gray-200 focus:border-blue-400'}`}
          />
          <button onClick={() => setShowPw(!showPw)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400">
            {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
          {errors.password && <p className="text-xs text-red-500 mt-1">{errors.password}</p>}
        </div>

        <div>
          <input
            type={showPw ? 'text' : 'password'}
            placeholder="Confirmer le mot de passe"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleNext()}
            className={`w-full px-4 py-4 rounded-2xl border-2 text-sm outline-none bg-white transition-colors ${errors.confirm ? 'border-red-400' : 'border-gray-200 focus:border-blue-400'}`}
          />
          {errors.confirm && <p className="text-xs text-red-500 mt-1">{errors.confirm}</p>}
        </div>
      </motion.div>

      <motion.button
        whileTap={{ scale: 0.98 }}
        onClick={handleNext}
        className="mt-8 w-full py-4 rounded-2xl text-white font-extrabold text-base"
        style={{ background: 'linear-gradient(135deg, #0066ff, #00d4ff)' }}
      >
        Continuer →
      </motion.button>
    </div>
  );
}
