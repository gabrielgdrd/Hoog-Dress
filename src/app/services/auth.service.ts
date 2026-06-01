import { supabase } from '../../lib/supabase';
import type { UserProfile } from '../types/models';

export interface SignUpData {
  email: string;
  password: string;
  firstname: string;
  lastname: string;
  phone?: string;
}

export interface SignInData {
  email: string;
  password: string;
}

export const authService = {
  async signUp({ email, password, firstname, lastname, phone }: SignUpData) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { firstname, lastname, phone },
      },
    });
    if (error) throw error;
    if (data.user) {
      const { error: profileError } = await supabase.from('users').upsert({
        id: data.user.id,
        firstname,
        lastname,
        phone: phone || null,
        role: 'customer' as const,
      });
      if (profileError) console.error('[Auth] Profile creation error:', profileError);
    }
    return data;
  },

  async signIn({ email, password }: SignInData) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data;
  },

  async signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  },

  async getSession() {
    const { data, error } = await supabase.auth.getSession();
    if (error) throw error;
    return data.session;
  },

  async getProfile(userId: string): Promise<UserProfile | null> {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', userId)
      .single();
    if (error) return null;
    return data as unknown as UserProfile;
  },

  async updateProfile(userId: string, updates: Partial<Omit<UserProfile, 'id' | 'created_at' | 'addresses' | 'email'>>) {
    const { data, error } = await supabase
      .from('users')
      .update(updates)
      .eq('id', userId)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  onAuthStateChange(callback: (session: import('@supabase/supabase-js').Session | null) => void) {
    return supabase.auth.onAuthStateChange((_event, session) => callback(session));
  },
};
