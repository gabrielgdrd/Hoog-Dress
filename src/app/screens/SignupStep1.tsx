import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router';

export default function SignupStep1() {
  const navigate = useNavigate();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');

  const handleNext = () => {
    if (!firstName.trim() || !lastName.trim()) return;
    localStorage.setItem('signup_step1', JSON.stringify({ firstName: firstName.trim(), lastName: lastName.trim() }));
    navigate('/signup/step2');
  };

  return (
    <div className="min-h-dvh flex flex-col px-5 pb-10" style={{ background: 'var(--color-bg)' }}>
      <div className="pt-12 mb-6 flex items-center justify-between">
        <button onClick={() => navigate(-1)} className="w-9 h-9 rounded-full bg-white flex items-center justify-center shadow-sm">
          <ArrowLeft size={18} />
        </button>
        <span className="text-sm text-gray-400 font-semibold">1 / 3</span>
      </div>

      {/* Progress */}
      <div className="flex gap-1.5 mb-8">
        {[1, 2, 3].map((n) => (
          <div key={n} className={`flex-1 h-1.5 rounded-full transition-all ${n === 1 ? 'bg-blue-500' : 'bg-gray-200'}`} />
        ))}
      </div>

      <h1 className="text-2xl font-black text-gray-900 mb-1">Comment vous appelez-vous ?</h1>
      <p className="text-sm text-gray-500 mb-8">Nous personnalisons votre expérience</p>

      <div className="space-y-4 flex-1">
        <input
          type="text"
          placeholder="Prénom"
          value={firstName}
          onChange={(e) => setFirstName(e.target.value)}
          className="w-full px-4 py-4 rounded-2xl border-2 border-gray-200 focus:border-blue-400 text-sm outline-none bg-white"
          autoFocus
        />
        <input
          type="text"
          placeholder="Nom"
          value={lastName}
          onChange={(e) => setLastName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleNext()}
          className="w-full px-4 py-4 rounded-2xl border-2 border-gray-200 focus:border-blue-400 text-sm outline-none bg-white"
        />
      </div>

      <motion.button
        whileTap={{ scale: 0.98 }}
        onClick={handleNext}
        disabled={!firstName.trim() || !lastName.trim()}
        className="mt-8 w-full py-4 rounded-2xl text-white font-extrabold text-base disabled:opacity-40"
        style={{ background: 'linear-gradient(135deg, #0066ff, #00d4ff)' }}
      >
        Continuer →
      </motion.button>

      <p className="text-center text-sm text-gray-500 mt-4">
        Déjà inscrit ?{' '}
        <button onClick={() => navigate('/login')} className="font-bold" style={{ color: '#0066ff' }}>
          Se connecter
        </button>
      </p>
    </div>
  );
}
