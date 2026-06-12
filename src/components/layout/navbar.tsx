'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '../../context/auth-context';
import { useCart } from '../../context/cart-context';
import { Ticket, User, Shield, LogOut, ChevronDown, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Navbar() {
  const { user, login, logout } = useAuth();
  const { items } = useCart();
  const pathname = usePathname();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const toggleDropdown = () => setDropdownOpen(!dropdownOpen);

  const handleRoleToggle = async () => {
    if (!user) return;
    const nextRole = user.role === 'admin' ? 'customer' : 'admin';
    await login('guest@example.com', nextRole);
    setDropdownOpen(false);
  };

  const isActive = (path: string) => pathname === path;

  return (
    <header className="sticky top-0 z-50 w-full border-b border-zinc-800/80 bg-zinc-950/60 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        
        {/* Logo */}
        <Link href="/" className="flex items-center space-x-2 group">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 shadow-[0_0_20px_rgba(99,102,241,0.3)] transition-transform group-hover:scale-105">
            <Ticket className="h-5 w-5 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-zinc-100 to-zinc-400 bg-clip-text text-transparent">
            TICKETRY
          </span>
        </Link>

        {/* Navigation links */}
        <nav className="hidden md:flex items-center space-x-6">
          <Link 
            href="/concerts" 
            className={`text-sm font-medium transition-colors ${
              isActive('/concerts') ? 'text-indigo-400' : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Concerts
          </Link>
          {user && (
            <Link 
              href="/dashboard" 
              className={`text-sm font-medium transition-colors ${
                isActive('/dashboard') ? 'text-indigo-400' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              My Tickets
            </Link>
          )}
          {user?.role === 'admin' && (
            <Link 
              href="/admin" 
              className={`text-sm font-medium flex items-center space-x-1.5 transition-colors ${
                isActive('/admin') ? 'text-indigo-400' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Shield className="h-3.5 w-3.5" />
              <span>Admin Console</span>
            </Link>
          )}
        </nav>

        {/* Auth / Cart */}
        <div className="flex items-center space-x-4">
          {/* Cart Icon */}
          {items.length > 0 && (
            <Link 
              href="/booking/checkout" 
              className="relative flex items-center justify-center h-10 px-3 rounded-lg border border-indigo-500/30 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 transition-all text-xs font-semibold gap-1.5"
            >
              <Ticket className="h-4 w-4" />
              <span>Checkout ({items.length})</span>
              <span className="absolute -top-1.5 -right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-indigo-500 text-[10px] text-white font-bold">
                {items.length}
              </span>
            </Link>
          )}

          {/* User Menu */}
          {user ? (
            <div className="relative">
              <button 
                onClick={toggleDropdown}
                className="flex items-center space-x-2 h-10 px-3 rounded-lg border border-zinc-800 bg-zinc-900/40 hover:bg-zinc-900/70 text-zinc-300 transition-all"
              >
                <div className="h-5 w-5 rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center text-[10px] font-bold text-white overflow-hidden">
                  {user.avatar_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={user.avatar_url} alt={user.full_name} className="h-full w-full object-cover" />
                  ) : (
                    user.full_name.charAt(0)
                  )}
                </div>
                <span className="text-xs font-medium max-w-[100px] truncate hidden sm:inline">{user.full_name}</span>
                <ChevronDown className="h-3.5 w-3.5 text-zinc-500" />
              </button>

              <AnimatePresence>
                {dropdownOpen && (
                  <motion.div 
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 mt-2 w-56 rounded-xl border border-zinc-800 bg-zinc-900/90 p-1.5 shadow-2xl backdrop-blur-lg"
                  >
                    <div className="px-2.5 py-2 border-b border-zinc-800/60 mb-1">
                      <p className="text-xs font-semibold text-zinc-200 truncate">{user.full_name}</p>
                      <span className="inline-flex items-center rounded-full bg-zinc-800 px-1.5 py-0.5 text-[9px] font-medium text-zinc-400 capitalize mt-1 border border-zinc-700/50">
                        {user.role} Account
                      </span>
                    </div>

                    <button 
                      onClick={handleRoleToggle}
                      className="flex w-full items-center space-x-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-zinc-300 hover:bg-zinc-800 hover:text-white transition-colors"
                    >
                      <RefreshCw className="h-3.5 w-3.5 text-indigo-400" />
                      <span>Switch to {user.role === 'admin' ? 'Customer' : 'Admin'}</span>
                    </button>

                    <Link 
                      href="/dashboard"
                      onClick={() => setDropdownOpen(false)}
                      className="flex w-full items-center space-x-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-zinc-300 hover:bg-zinc-800 hover:text-white transition-colors"
                    >
                      <User className="h-3.5 w-3.5 text-zinc-400" />
                      <span>My Profile & Bookings</span>
                    </Link>

                    {user.role === 'admin' && (
                      <Link 
                        href="/admin"
                        onClick={() => setDropdownOpen(false)}
                        className="flex w-full items-center space-x-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-zinc-300 hover:bg-zinc-800 hover:text-white transition-colors"
                      >
                        <Shield className="h-3.5 w-3.5 text-zinc-400" />
                        <span>Admin Dashboard</span>
                      </Link>
                    )}

                    <div className="border-t border-zinc-800/60 mt-1 pt-1">
                      <button 
                        onClick={() => { logout(); setDropdownOpen(false); }}
                        className="flex w-full items-center space-x-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-colors"
                      >
                        <LogOut className="h-3.5 w-3.5" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <div className="flex items-center space-x-2">
              <Link 
                href="/auth/login"
                className="text-xs font-semibold text-zinc-300 hover:text-white px-3 py-2 transition-colors"
              >
                Sign In
              </Link>
              <Link 
                href="/auth/register"
                className="text-xs font-semibold text-white bg-gradient-to-br from-indigo-500 to-violet-600 hover:shadow-[0_0_15px_rgba(99,102,241,0.25)] px-4 py-2 rounded-lg transition-all"
              >
                Register
              </Link>
            </div>
          )}
        </div>

      </div>
    </header>
  );
}
