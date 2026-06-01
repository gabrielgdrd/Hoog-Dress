import { useEffect, useState, useCallback } from 'react';
import { addressesService } from '../services/addresses.service';
import type { DbAddress } from '../types/models';
import type { Database } from '../types/database';

type AddressInsert = Database['public']['Tables']['addresses']['Insert'];

export function useAddresses(userId: string | null) {
  const [addresses, setAddresses] = useState<DbAddress[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!userId) { setAddresses([]); setLoading(false); return; }
    try {
      const data = await addressesService.getAddresses(userId);
      setAddresses(data);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => { load(); }, [load]);

  const addAddress = useCallback(async (address: Omit<AddressInsert, 'user_id'>) => {
    if (!userId) return;
    const created = await addressesService.addAddress(userId, address);
    setAddresses((prev) => [...prev, created]);
    return created;
  }, [userId]);

  const updateAddress = useCallback(async (id: string, updates: Database['public']['Tables']['addresses']['Update']) => {
    const updated = await addressesService.updateAddress(id, updates);
    setAddresses((prev) => prev.map((a) => (a.id === id ? updated : a)));
    return updated;
  }, []);

  const deleteAddress = useCallback(async (id: string) => {
    await addressesService.deleteAddress(id);
    setAddresses((prev) => prev.filter((a) => a.id !== id));
  }, []);

  const setDefault = useCallback(async (id: string) => {
    if (!userId) return;
    await addressesService.setDefault(userId, id);
    setAddresses((prev) => prev.map((a) => ({ ...a, is_default: a.id === id })));
  }, [userId]);

  const defaultAddress = addresses.find((a) => a.is_default) ?? addresses[0] ?? null;

  return { addresses, loading, defaultAddress, addAddress, updateAddress, deleteAddress, setDefault, refetch: load };
}
