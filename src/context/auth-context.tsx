'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../lib/supabase-client';
import { isLiveMode } from '../lib/db-adapter';
import { Profile } from '../types';

interface AuthContextType {
  user: Profile | null;
  loading: boolean;
  login: (email: string, role?: 'customer' | 'admin') => Promise<void>;
  logout: () => Promise<void>;
  register: (email: string, fullName: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  // Load default guest session or fetch from Supabase
  useEffect(() => {
    async function loadSession() {
      if (isLiveMode && supabase) {
        try {
          const { data: { session } } = await supabase.auth.getSession();
          if (session?.user) {
            const { data: profile } = await supabase
              .from('profiles')
              .select('*')
              .eq('id', session.user.id)
              .single();
            
            if (profile) {
              setUser(profile as Profile);
            }
          }
        } catch (e) {
          console.error('Failed to load live auth session:', e);
        }
      } else {
        // Mock Session loading
        const stored = localStorage.getItem('ticket_reserve_session');
        if (stored) {
          setUser(JSON.parse(stored));
        } else {
          // Setup a default customer user session for easy review
          const defaultGuest: Profile = {
            id: 'customer-1',
            full_name: 'Jane Doe',
            avatar_url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
            role: 'customer',
            created_at: new Date().toISOString()
          };
          localStorage.setItem('ticket_reserve_session', JSON.stringify(defaultGuest));
          setUser(defaultGuest);
        }
      }
      setLoading(false);
    }
    loadSession();
  }, []);

  const login = async (email: string, role: 'customer' | 'admin' = 'customer') => {
    setLoading(true);
    if (isLiveMode && supabase) {
      // Direct email magic link or basic login logic in live Mode
      const { error } = await supabase.auth.signInWithOtp({ email });
      if (error) throw error;
    } else {
      // Mock Login: Assign default mock profiles depending on role
      const mockProfile: Profile = role === 'admin' 
        ? {
            id: 'admin-1',
            full_name: 'Admin Host',
            avatar_url: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150',
            role: 'admin',
            created_at: new Date().toISOString()
          }
        : {
            id: 'customer-1',
            full_name: 'Jane Doe',
            avatar_url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
            role: 'customer',
            created_at: new Date().toISOString()
          };

      localStorage.setItem('ticket_reserve_session', JSON.stringify(mockProfile));
      setUser(mockProfile);
    }
    setLoading(false);
  };

  const register = async (email: string, fullName: string) => {
    setLoading(true);
    if (isLiveMode && supabase) {
      const { error } = await supabase.auth.signUp({
        email,
        password: 'temporary-password-123', // Demo placeholder
        options: {
          data: { full_name: fullName }
        }
      });
      if (error) throw error;
    } else {
      const mockProfile: Profile = {
        id: `customer-${Math.random().toString(36).substr(2, 9)}`,
        full_name: fullName,
        role: 'customer',
        created_at: new Date().toISOString()
      };
      localStorage.setItem('ticket_reserve_session', JSON.stringify(mockProfile));
      setUser(mockProfile);
    }
    setLoading(false);
  };

  const logout = async () => {
    setLoading(true);
    if (isLiveMode && supabase) {
      await supabase.auth.signOut();
    }
    localStorage.removeItem('ticket_reserve_session');
    setUser(null);
    setLoading(false);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, register }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
