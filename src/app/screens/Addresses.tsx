import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router';
import AddressManager from '../components/AddressManager';

export default function Addresses() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(true);

  return (
    <div className="min-h-dvh" style={{ background: 'var(--color-bg)' }}>
      <div className="px-5 pt-12 pb-4 bg-white border-b border-gray-100 flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center">
          <ArrowLeft size={18} />
        </button>
        <h1 className="text-lg font-extrabold text-gray-900">Mes adresses</h1>
      </div>
      <AddressManager
        isOpen={open}
        onClose={() => { setOpen(false); navigate(-1); }}
      />
    </div>
  );
}
