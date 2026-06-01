import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Home, Briefcase, MapPin, Plus, Check, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useAddresses } from '../hooks/useAddresses';
import { toast } from 'sonner';
import { validateAddress } from '../utils/validation';
import { estimateCoordinatesFromPostalCode, determineDistrict } from '../utils/delivery';
import type { DbAddress } from '../types/models';

interface AddressManagerProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect?: (address: DbAddress) => void;
}

const typeIcons = { home: Home, work: Briefcase, other: MapPin };
const typeLabels = { home: 'Domicile', work: 'Travail', other: 'Autre' };

export default function AddressManager({ isOpen, onClose, onSelect }: AddressManagerProps) {
  const { user } = useAuth();
  const { addresses, addAddress, deleteAddress, setDefault } = useAddresses(user?.id ?? null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    label: 'Domicile',
    type: 'home' as 'home' | 'work' | 'other',
    street: '',
    complement: '',
    postalCode: '',
    city: '',
    country: 'France',
    isMain: true,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = async () => {
    const { isValid, errors: errs } = validateAddress(form.street, form.postalCode, form.city);
    if (!isValid) { setErrors(errs); return; }

    if (!user) {
      toast.error('Connectez-vous pour enregistrer des adresses');
      return;
    }

    const coords = estimateCoordinatesFromPostalCode(form.postalCode);
    const district = determineDistrict(form.postalCode, coords);

    await addAddress({
      label: form.label,
      type: form.type,
      street: form.street,
      complement: form.complement || null,
      city: form.city,
      postal_code: form.postalCode,
      country: form.country,
      is_default: form.isMain,
      district,
      lat: coords.lat,
      lng: coords.lng,
    });

    toast.success('Adresse ajoutée !', { id: 'addr-added' });
    setShowForm(false);
    setForm({ label: 'Domicile', type: 'home', street: '', complement: '', postalCode: '', city: '', country: 'France', isMain: true });
    setErrors({});
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-40"
            onClick={onClose}
          />
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] bg-white rounded-t-3xl z-50 max-h-[85vh] overflow-y-auto pb-8"
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 sticky top-0 bg-white">
              <h3 className="text-base font-bold">Mes adresses</h3>
              <button onClick={onClose} className="p-2 rounded-full bg-gray-100">
                <X size={18} />
              </button>
            </div>

            {!showForm ? (
              <div className="p-5 space-y-3">
                {addresses.map((addr) => {
                  const Icon = typeIcons[addr.type] || MapPin;
                  return (
                    <div
                      key={addr.id}
                      className={`p-4 rounded-2xl border-2 cursor-pointer transition-all ${addr.is_default ? 'border-blue-500 bg-blue-50' : 'border-gray-100 bg-gray-50'}`}
                      onClick={() => { onSelect?.(addr); onClose(); }}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <div className="w-8 h-8 rounded-full flex items-center justify-center bg-blue-100 mt-0.5 shrink-0">
                            <Icon size={16} style={{ color: '#0066FF' }} />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-bold text-gray-900">{addr.label}</span>
                              {addr.is_default && (
                                <span className="text-xs px-2 py-0.5 rounded-full text-white" style={{ background: '#0066FF' }}>
                                  Principal
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-gray-600 mt-0.5">{addr.street}</p>
                            {addr.complement && <p className="text-xs text-gray-500">{addr.complement}</p>}
                            <p className="text-xs text-gray-600">{addr.postal_code} {addr.city}</p>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          {!addr.is_default && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                if (user) setDefault(addr.id);
                                toast.success('Adresse principale mise à jour');
                              }}
                              className="p-2 rounded-full bg-white border border-gray-200"
                            >
                              <Check size={14} className="text-gray-400" />
                            </button>
                          )}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteAddress(addr.id);
                              toast.success('Adresse supprimée');
                            }}
                            className="p-2 rounded-full bg-white border border-gray-200"
                          >
                            <Trash2 size={14} className="text-red-400" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}

                {addresses.length === 0 && (
                  <div className="text-center py-8 text-gray-400">
                    <MapPin size={32} className="mx-auto mb-2 opacity-40" />
                    <p className="text-sm">Aucune adresse enregistrée</p>
                    {!user && <p className="text-xs mt-1 text-gray-300">Connectez-vous pour sauvegarder vos adresses</p>}
                  </div>
                )}

                <button
                  onClick={() => setShowForm(true)}
                  className="w-full py-4 border-2 border-dashed border-blue-200 rounded-2xl flex items-center justify-center gap-2 text-sm font-semibold"
                  style={{ color: '#0066FF' }}
                >
                  <Plus size={18} />
                  Ajouter une adresse
                </button>
              </div>
            ) : (
              <div className="p-5 space-y-4">
                <h4 className="font-bold text-gray-900">Nouvelle adresse</h4>

                <div className="flex gap-2">
                  {(['home', 'work', 'other'] as const).map((t) => {
                    const Icon = typeIcons[t];
                    return (
                      <button
                        key={t}
                        onClick={() => setForm((f) => ({ ...f, type: t, label: typeLabels[t] }))}
                        className={`flex-1 py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1 border-2 transition-all ${form.type === t ? 'border-blue-500 bg-blue-50 text-blue-600' : 'border-gray-200 text-gray-500'}`}
                      >
                        <Icon size={14} />
                        {typeLabels[t]}
                      </button>
                    );
                  })}
                </div>

                <div>
                  <input
                    type="text"
                    placeholder="Rue et numéro *"
                    value={form.street}
                    onChange={(e) => setForm((f) => ({ ...f, street: e.target.value }))}
                    className={`w-full px-4 py-3 rounded-xl border-2 text-sm outline-none transition-colors ${errors.street ? 'border-red-400' : 'border-gray-200 focus:border-blue-400'}`}
                  />
                  {errors.street && <p className="text-xs text-red-500 mt-1">{errors.street}</p>}
                </div>
                <input
                  type="text"
                  placeholder="Complément (bât, étage…)"
                  value={form.complement}
                  onChange={(e) => setForm((f) => ({ ...f, complement: e.target.value }))}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-400 text-sm outline-none"
                />
                <div className="flex gap-3">
                  <div className="flex-1">
                    <input
                      type="text"
                      placeholder="Code postal *"
                      value={form.postalCode}
                      maxLength={5}
                      onChange={(e) => setForm((f) => ({ ...f, postalCode: e.target.value.replace(/\D/g, '') }))}
                      className={`w-full px-4 py-3 rounded-xl border-2 text-sm outline-none transition-colors ${errors.postalCode ? 'border-red-400' : 'border-gray-200 focus:border-blue-400'}`}
                    />
                    {errors.postalCode && <p className="text-xs text-red-500 mt-1">{errors.postalCode}</p>}
                  </div>
                  <div className="flex-1">
                    <input
                      type="text"
                      placeholder="Ville *"
                      value={form.city}
                      onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}
                      className={`w-full px-4 py-3 rounded-xl border-2 text-sm outline-none transition-colors ${errors.city ? 'border-red-400' : 'border-gray-200 focus:border-blue-400'}`}
                    />
                    {errors.city && <p className="text-xs text-red-500 mt-1">{errors.city}</p>}
                  </div>
                </div>

                <label className="flex items-center gap-3 cursor-pointer">
                  <div
                    onClick={() => setForm((f) => ({ ...f, isMain: !f.isMain }))}
                    className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all ${form.isMain ? 'border-blue-500 bg-blue-500' : 'border-gray-300'}`}
                  >
                    {form.isMain && <Check size={12} className="text-white" />}
                  </div>
                  <span className="text-sm text-gray-700">Définir comme adresse principale</span>
                </label>

                <div className="flex gap-3 pt-2">
                  <button
                    onClick={() => setShowForm(false)}
                    className="flex-1 py-3 rounded-2xl border-2 border-gray-200 text-sm font-semibold text-gray-600"
                  >
                    Annuler
                  </button>
                  <motion.button
                    whileTap={{ scale: 0.98 }}
                    onClick={handleSubmit}
                    className="flex-1 py-3 rounded-2xl text-white text-sm font-bold"
                    style={{ background: 'linear-gradient(135deg, #0066FF, #00AEEF)' }}
                  >
                    Enregistrer
                  </motion.button>
                </div>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
