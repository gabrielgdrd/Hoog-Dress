import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Check } from 'lucide-react';
import { useNavigate } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { validateAddress } from '../utils/validation';
import { estimateCoordinatesFromPostalCode, determineDistrict } from '../utils/delivery';
import { toast } from 'sonner';

const COUNTRIES = ['France', 'Belgique', 'Suisse', 'Luxembourg', 'Espagne'];

export default function SignupStep3() {
  const navigate = useNavigate();
  const { signUp } = useAuth();
  const [form, setForm] = useState({ street: '', complement: '', postalCode: '', city: '', country: 'France', isMain: true });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const handleFinish = async () => {
    const { isValid, errors: errs } = validateAddress(form.street, form.postalCode, form.city);
    if (!isValid) { setErrors(errs); return; }

    setLoading(true);
    try {
      const step1 = JSON.parse(localStorage.getItem('signup_step1') || '{}');
      const step2 = JSON.parse(localStorage.getItem('signup_step2') || '{}');

      if (!step1.firstName || !step2.email || !step2.password) {
        toast.error('Retournez à l\'étape 1');
        navigate('/signup/step1');
        return;
      }

      const coords = estimateCoordinatesFromPostalCode(form.postalCode);
      const district = determineDistrict(form.postalCode, coords);

      // 1. Create Supabase auth account
      await signUp({
        email: step2.email,
        password: step2.password,
        firstname: step1.firstName,
        lastname: step1.lastName || '',
        phone: step2.phone || undefined,
      });

      // 2. Store address in localStorage — it will be saved after email confirmation
      //    (or the AuthContext will pick it up when session is ready)
      localStorage.setItem('pending_address', JSON.stringify({
        label: 'Domicile',
        type: 'home',
        street: form.street,
        complement: form.complement || null,
        city: form.city,
        postal_code: form.postalCode,
        country: form.country,
        is_default: true,
        district,
        lat: coords.lat,
        lng: coords.lng,
      }));

      localStorage.removeItem('signup_step1');
      localStorage.removeItem('signup_step2');

      toast.success(`Bienvenue, ${step1.firstName} !`);
      navigate('/signup/success');
    } catch (err) {
      const msg = (err as Error).message ?? 'Erreur lors de la création du compte';
      toast.error(msg.includes('already registered') ? 'Cet email est déjà utilisé' : msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-dvh flex flex-col px-5 pb-10" style={{ background: 'var(--bg)' }}>
      <div className="pt-12 mb-6 flex items-center justify-between">
        <button onClick={() => navigate(-1)} className="w-9 h-9 rounded-full bg-white flex items-center justify-center shadow-sm">
          <ArrowLeft size={18} />
        </button>
        <span className="text-sm text-gray-400 font-semibold">3 / 3</span>
      </div>

      <div className="flex gap-1.5 mb-8">
        {[1, 2, 3].map((n) => (
          <div key={n} className="flex-1 h-1.5 rounded-full bg-blue-500 transition-all" />
        ))}
      </div>

      <h1 className="text-2xl font-black text-gray-900 mb-1">Votre adresse</h1>
      <p className="text-sm text-gray-500 mb-6">Pour estimer vos temps de livraison</p>

      <div className="space-y-4">
        <div>
          <input
            type="text"
            placeholder="Rue et numéro *"
            value={form.street}
            onChange={(e) => setForm((f) => ({ ...f, street: e.target.value }))}
            className={`w-full px-4 py-4 rounded-2xl border-2 text-sm outline-none bg-white transition-colors ${errors.street ? 'border-red-400' : 'border-gray-200 focus:border-blue-400'}`}
          />
          {errors.street && <p className="text-xs text-red-500 mt-1">{errors.street}</p>}
        </div>
        <input
          type="text"
          placeholder="Complément (bât, étage…)"
          value={form.complement}
          onChange={(e) => setForm((f) => ({ ...f, complement: e.target.value }))}
          className="w-full px-4 py-4 rounded-2xl border-2 border-gray-200 focus:border-blue-400 text-sm outline-none bg-white"
        />
        <div className="flex gap-3">
          <div className="flex-1">
            <input
              type="text"
              placeholder="Code postal *"
              value={form.postalCode}
              maxLength={5}
              onChange={(e) => setForm((f) => ({ ...f, postalCode: e.target.value.replace(/\D/g, '') }))}
              className={`w-full px-4 py-4 rounded-2xl border-2 text-sm outline-none bg-white transition-colors ${errors.postalCode ? 'border-red-400' : 'border-gray-200 focus:border-blue-400'}`}
            />
            {errors.postalCode && <p className="text-xs text-red-500 mt-1">{errors.postalCode}</p>}
          </div>
          <div className="flex-1">
            <input
              type="text"
              placeholder="Ville *"
              value={form.city}
              onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}
              className={`w-full px-4 py-4 rounded-2xl border-2 text-sm outline-none bg-white transition-colors ${errors.city ? 'border-red-400' : 'border-gray-200 focus:border-blue-400'}`}
            />
            {errors.city && <p className="text-xs text-red-500 mt-1">{errors.city}</p>}
          </div>
        </div>
        <select
          value={form.country}
          onChange={(e) => setForm((f) => ({ ...f, country: e.target.value }))}
          className="w-full px-4 py-4 rounded-2xl border-2 border-gray-200 focus:border-blue-400 text-sm outline-none bg-white"
        >
          {COUNTRIES.map((c) => <option key={c}>{c}</option>)}
        </select>

        <label className="flex items-center gap-3 cursor-pointer" onClick={() => setForm((f) => ({ ...f, isMain: !f.isMain }))}>
          <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all ${form.isMain ? 'border-blue-500 bg-blue-500' : 'border-gray-300'}`}>
            {form.isMain && <Check size={12} className="text-white" />}
          </div>
          <span className="text-sm text-gray-700">Définir comme adresse principale</span>
        </label>
      </div>

      <motion.button
        whileTap={{ scale: 0.98 }}
        onClick={handleFinish}
        disabled={loading}
        className="mt-8 w-full py-4 rounded-2xl text-white font-extrabold text-base disabled:opacity-60 flex items-center justify-center gap-2"
        style={{ background: loading ? '#94a3b8' : 'linear-gradient(135deg, #0066FF, #00AEEF)' }}
      >
        {loading && <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />}
        Créer mon compte
      </motion.button>
    </div>
  );
}
