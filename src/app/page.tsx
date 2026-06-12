'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { getConcerts } from '../lib/db-adapter';
import { Concert } from '../types';
import ConcertCard from '../components/concerts/concert-card';
import { Ticket, ArrowRight, Zap, Shield, Sparkles, Layout } from 'lucide-react';
import { motion } from 'framer-motion';

export default function LandingPage() {
  const [featured, setFeatured] = useState<Concert[]>([]);

  useEffect(() => {
    async function loadFeatured() {
      const data = await getConcerts();
      setFeatured(data.slice(0, 3)); // Display up to 3 featured concerts
    }
    loadFeatured();
  }, []);

  return (
    <div className="flex-grow flex flex-col bg-zinc-950">
      
      {/* 1. Hero Spotlight Section */}
      <section className="relative overflow-hidden py-20 lg:py-32 flex flex-col items-center justify-center text-center">
        {/* Glow backdrop decorative */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-gradient-to-tr from-indigo-500/10 to-violet-500/10 rounded-full blur-[120px] pointer-events-none" />
        
        <div className="mx-auto max-w-4xl px-4 sm:px-6 space-y-6 relative z-10 flex flex-col items-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center space-x-1.5 rounded-full bg-zinc-900 border border-zinc-800 px-3.5 py-1 text-xs font-semibold text-zinc-400"
          >
            <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
            <span>Next-Generation Ticket Reservation Platform</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-[1.1]"
          >
            Experience Live Shows Like{" "}
            <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-indigo-400 bg-clip-text text-transparent text-glow">
              Never Before
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-sm sm:text-lg text-zinc-400 max-w-2xl mx-auto leading-relaxed"
          >
            Choose your exact seats from interactive 3D curved seating charts, reserve holds in real-time, and download secure QR-code keys.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="flex flex-wrap justify-center gap-4 pt-4"
          >
            <Link 
              href="/concerts"
              className="h-11 px-6 rounded-xl bg-zinc-100 hover:bg-white text-zinc-950 text-xs font-semibold flex items-center justify-center space-x-1.5 transition-all shadow-[0_4px_15px_rgba(255,255,255,0.1)] hover:scale-[1.02]"
            >
              <span>Explore Concerts</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link 
              href="/dashboard"
              className="h-11 px-6 rounded-xl border border-zinc-850 bg-zinc-900/40 text-zinc-300 hover:text-white text-xs font-semibold flex items-center justify-center space-x-1.5 transition-all hover:bg-zinc-900"
            >
              <span>View My Tickets</span>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* 2. Features Grid */}
      <section className="py-16 border-t border-zinc-900 bg-zinc-950/20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
          
          <div className="text-center space-y-2">
            <h2 className="text-2xl font-bold tracking-tight text-white">Built for High-Fidelity Performance</h2>
            <p className="text-xs text-zinc-500 max-w-md mx-auto">Explore features designed to show modular software architecture.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Feature 1 */}
            <div className="rounded-2xl border border-zinc-900 bg-zinc-950/40 p-6 space-y-4 hover:border-zinc-800 transition-colors">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
                <Layout className="h-5 w-5" />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">Interactive Seating</h3>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Responsive visual SVG seat maps mapping exact layout config variables. Multi-select and real-time refresh.
                </p>
              </div>
            </div>

            {/* Feature 2 */}
            <div className="rounded-2xl border border-zinc-900 bg-zinc-950/40 p-6 space-y-4 hover:border-zinc-800 transition-colors">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                <Zap className="h-5 w-5" />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">Live Seat Hold</h3>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Locking mechanism holding ticket bookings. Polling integrations simulate state updates from concurrent customers.
                </p>
              </div>
            </div>

            {/* Feature 3 */}
            <div className="rounded-2xl border border-zinc-900 bg-zinc-950/40 p-6 space-y-4 hover:border-zinc-800 transition-colors">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400">
                <Shield className="h-5 w-5" />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">Secure QR Codes</h3>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Ticket verification keys generated using dynamic checksum salts. Easily printable or downloadable as PDF receipt.
                </p>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* 3. Featured Concerts Panel */}
      {featured.length > 0 && (
        <section className="py-16 border-t border-zinc-900">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold tracking-tight text-white uppercase tracking-wide">Featured Concerts</h2>
              <Link href="/concerts" className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center space-x-1.5 transition-colors">
                <span>View All Shows</span>
                <ArrowRight className="h-4.5 w-4.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {featured.map(c => (
                <div key={c.id}>
                  <ConcertCard concert={c} />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

    </div>
  );
}
