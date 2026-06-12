'use client';

import React, { useState } from 'react';
import { useAuth } from '../../../context/auth-context';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Ticket, Mail, Shield } from 'lucide-react';
import GlassCard from '../../../components/common/glass-card';

export default function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent, role?: 'customer' | 'admin') => {
    if (e) e.preventDefault();
    setIsSubmitting(true);
    try {
      await login(email || 'guest@example.com', role || 'customer');
      router.push('/concerts');
    } catch (err) {
      console.error('Failed to log in:', err);
      alert('Login failed. Please verify credentials.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex-grow min-h-screen bg-zinc-950 flex flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      
      {/* Glow backdrop decorative */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-indigo-500/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="w-full max-w-md space-y-6 relative z-10">
        
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center space-y-2">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-[0_0_20px_rgba(99,102,241,0.2)]">
            <Ticket className="h-5.5 w-5.5 text-white" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-white">Sign in to Ticketry</h2>
          <p className="text-xs text-zinc-500">Secure ticket reservations and layout management.</p>
        </div>

        {/* Credentials Form */}
        <GlassCard className="bg-zinc-950/40 border-zinc-900 space-y-5">
          
          {/* Quick Portfolio reviewer bypasses */}
          <div className="space-y-2 border-b border-zinc-900 pb-4">
            <span className="text-[9px] uppercase font-bold text-indigo-400 tracking-wider flex items-center gap-1.5">
              <Shield className="h-3.5 w-3.5" />
              <span>Reviewer Quick-Access Shortcuts</span>
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={(e) => handleLogin(e, 'customer')}
                className="h-9 rounded-lg bg-zinc-900 border border-zinc-800 hover:bg-zinc-800/80 text-zinc-300 text-xs font-semibold cursor-pointer transition-colors"
              >
                Sign in as Customer
              </button>
              <button
                onClick={(e) => handleLogin(e, 'admin')}
                className="h-9 rounded-lg bg-zinc-900 border border-zinc-800 hover:bg-zinc-800/80 text-zinc-300 text-xs font-semibold cursor-pointer transition-colors"
              >
                Sign in as Admin
              </button>
            </div>
          </div>

          <form onSubmit={(e) => handleLogin(e)} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[10px] uppercase font-bold text-zinc-400">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-650" />
                <input
                  type="email"
                  required
                  placeholder="jane@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-10 pl-9 pr-3 rounded-lg border border-zinc-800 bg-zinc-900/40 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-indigo-500/50"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-10 rounded-lg bg-zinc-100 hover:bg-white text-zinc-950 text-xs font-semibold uppercase tracking-wider transition-colors flex items-center justify-center cursor-pointer"
            >
              {isSubmitting ? 'Sending Link...' : 'Continue with Email'}
            </button>
          </form>

          <div className="relative flex py-2 items-center">
            <div className="flex-grow border-t border-zinc-900"></div>
            <span className="flex-shrink mx-4 text-[9px] uppercase font-bold text-zinc-650">Or</span>
            <div className="flex-grow border-t border-zinc-900"></div>
          </div>

          {/* Social login option */}
          <button
            onClick={(e) => handleLogin(e, 'customer')}
            className="w-full h-10 rounded-lg border border-zinc-850 bg-zinc-900/40 text-zinc-300 hover:text-white hover:bg-zinc-900 text-xs font-semibold flex items-center justify-center space-x-2 transition-colors cursor-pointer"
          >
            <svg className="h-4 w-4 shrink-0 text-zinc-400 fill-current" viewBox="0 0 24 24">
              <path d="M12.24 10.285V14.4h6.887c-.648 2.41-2.519 4.114-6.887 4.114-4.68 0-8.473-3.832-8.473-8.518s3.793-8.517 8.473-8.517c2.197 0 4.16.804 5.671 2.347L19.98 1.7A12.023 12.023 0 0 0 12.24 0C5.48 0 0 5.48 0 12.24s5.48 12.24 12.24 12.24c6.88 0 11.76-4.82 11.76-11.89 0-.82-.07-1.42-.2-1.995H12.24z"/>
            </svg>
            <span>Continue with Google</span>
          </button>

        </GlassCard>

        <p className="text-center text-xs text-zinc-600">
          Don&apos;t have an account?{' '}
          <Link href="/auth/register" className="text-indigo-400 hover:text-indigo-300 font-semibold">
            Register free
          </Link>
        </p>

      </div>
    </div>
  );
}
