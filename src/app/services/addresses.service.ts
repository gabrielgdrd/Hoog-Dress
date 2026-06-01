import { supabase } from '../../lib/supabase';
import type { DbAddress } from '../types/models';
import type { Database } from '../types/database';

type AddressInsert = Database['public']['Tables']['addresses']['Insert'];
type AddressUpdate = Database['public']['Tables']['addresses']['Update'];

export const addressesService = {
  async getAddresses(userId: string): Promise<DbAddress[]> {
    const { data, error } = await supabase
      .from('addresses')
      .select('*')
      .eq('user_id', userId)
      .order('is_default', { ascending: false })
      .order('created_at', { ascending: true });
    if (error) throw error;
    return (data ?? []) as DbAddress[];
  },

  async getDefaultAddress(userId: string): Promise<DbAddress | null> {
    const { data, error } = await supabase
      .from('addresses')
      .select('*')
      .eq('user_id', userId)
      .eq('is_default', true)
      .maybeSingle();
    if (error) return null;
    return data as DbAddress | null;
  },

  async addAddress(userId: string, address: Omit<AddressInsert, 'user_id'>): Promise<DbAddress> {
    const existing = await addressesService.getAddresses(userId);
    const isDefault = existing.length === 0 ? true : (address.is_default ?? false);

    if (isDefault) {
      await supabase.from('addresses').update({ is_default: false }).eq('user_id', userId);
    }

    const { data, error } = await supabase
      .from('addresses')
      .insert({ ...address, user_id: userId, is_default: isDefault })
      .select()
      .single();
    if (error) throw error;
    return data as DbAddress;
  },

  async updateAddress(addressId: string, updates: AddressUpdate): Promise<DbAddress> {
    const { data, error } = await supabase
      .from('addresses')
      .update(updates)
      .eq('id', addressId)
      .select()
      .single();
    if (error) throw error;
    return data as DbAddress;
  },

  async deleteAddress(addressId: string): Promise<void> {
    const { error } = await supabase.from('addresses').delete().eq('id', addressId);
    if (error) throw error;
  },

  async setDefault(userId: string, addressId: string): Promise<void> {
    await supabase.from('addresses').update({ is_default: false }).eq('user_id', userId);
    const { error } = await supabase
      .from('addresses')
      .update({ is_default: true })
      .eq('id', addressId);
    if (error) throw error;
  },
};
