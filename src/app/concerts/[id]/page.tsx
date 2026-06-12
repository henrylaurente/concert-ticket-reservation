'use client';

import React, { useState, useEffect, use } from 'react';
import { getConcertById } from '../../../lib/db-adapter';
import { Concert } from '../../../types';
import SeatMap from '../../../components/concerts/seat-map';
import CountdownTimer from '../../../components/common/countdown-timer';
import { Calendar, MapPin, Music, ChevronLeft, ShieldCheck, Ticket } from 'lucide-react';
import Link from 'next/link';
import { formatCurrency, formatDate } from '../../../lib/utils';
import GlassCard from '../../../components/common/glass-card';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function ConcertDetailPage({ params }: PageProps) {
  const { id } = use(params);
  const [concert, setConcert] = useState<Concert | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadConcert() {
      try {
        const data = await getConcertById(id);
        if (data) setConcert(data);
      } catch (err) {
        console.error('Failed to load concert details:', err);
      } finally {
        setLoading(false);
      }
    }
    loadConcert();
  }, [id]);

  if (loading) {
    return (
      <div className="flex-grow min-h-screen bg-zinc-950 flex flex-col items-center justify-center space-y-4">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent" />
        <span className="text-xs text-zinc-500 font-semibold tracking-wider uppercase">Loading Event Details...</span>
      </div>
    );
  }

  if (!concert) {
    return (
      <div className="flex-grow min-h-screen bg-zinc-950 flex flex-col items-center justify-center space-y-4 text-center px-4">
        <h3 className="text-xl font-bold text-white">Event Not Found</h3>
        <p className="text-sm text-zinc-500">The concert details could not be retrieved. It may have been deleted or cancelled.</p>
        <Link href="/concerts" className="text-sm text-indigo-400 hover:text-indigo-300 font-medium">Back to Concerts</Link>
      </div>
    );
  }

  return (
    <div className="flex-grow min-h-screen bg-zinc-950 relative overflow-hidden pb-16">
      
      {/* Blurred Backdrop glow */}
      <div className="absolute top-0 left-0 w-full h-[500px] overflow-hidden pointer-events-none">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img 
          src={concert.banner_url} 
          alt="" 
          className="w-full h-full object-cover blur-[80px] opacity-15 scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-zinc-950/40 to-zinc-950" />
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-8 space-y-8 relative z-10">
        
        {/* Back navigation */}
        <Link 
          href="/concerts" 
          className="inline-flex items-center space-x-2 text-xs font-semibold text-zinc-400 hover:text-zinc-200 transition-colors bg-zinc-900/40 border border-zinc-800/80 px-3 py-1.5 rounded-lg backdrop-blur"
        >
          <ChevronLeft className="h-4 w-4" />
          <span>Back to Concerts</span>
        </Link>

        {/* Concert Hero Header Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          
          {/* Banner Photo */}
          <div className="lg:col-span-7 rounded-3xl overflow-hidden border border-zinc-900 bg-zinc-950/40 shadow-2xl h-64 sm:h-96 relative group">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img 
              src={concert.banner_url} 
              alt={concert.title} 
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/20 to-transparent" />
            
            <div className="absolute bottom-6 left-6 right-6 space-y-2">
              <span className="inline-flex items-center rounded-full bg-indigo-500/20 px-2.5 py-0.5 text-xs font-semibold text-indigo-300 border border-indigo-500/30 backdrop-blur-md">
                {concert.category}
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">{concert.title}</h1>
            </div>
          </div>

          {/* Quick Info & Countdown panel */}
          <GlassCard className="lg:col-span-5 flex flex-col justify-between space-y-6 bg-zinc-950/40 border-zinc-900">
            <div className="space-y-4">
              <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-400">Countdown to Showtime</span>
              <CountdownTimer targetDate={concert.date} />
            </div>

            <div className="space-y-4 border-t border-zinc-900 pt-5 text-sm text-zinc-300">
              <div className="flex items-start space-x-3">
                <Calendar className="h-5 w-5 text-zinc-500 shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <p className="font-semibold text-zinc-200">Date and Time</p>
                  <p className="text-xs text-zinc-400">{formatDate(concert.date)}</p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <MapPin className="h-5 w-5 text-zinc-500 shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <p className="font-semibold text-zinc-200">Venue</p>
                  <p className="text-xs text-zinc-400">{concert.venue?.name}</p>
                  <p className="text-[11px] text-zinc-500">{concert.venue?.address}, {concert.venue?.city}, {concert.venue?.state}</p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-zinc-900 pt-5 text-xs text-zinc-400">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-indigo-400" />
                <span>Verified Tickets</span>
              </span>
              <span>Capacity: {concert.venue?.capacity}</span>
            </div>
          </GlassCard>

        </div>

        {/* Detailed Grid: Seat Selection & Artist Spotlight */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Visual Seat Selection */}
          <div className="lg:col-span-8 space-y-6">
            <div className="space-y-1">
              <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
                <Ticket className="h-5 w-5 text-indigo-400" />
                <span>Select Your Seats</span>
              </h2>
              <p className="text-xs text-zinc-500">
                Click on the available seats on the map below. VIP seats are closest to the stage.
              </p>
            </div>
            
            <SeatMap concertId={concert.id} />
          </div>

          {/* Artist Profile & Pricing Tiers */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Pricing Card */}
            <GlassCard className="bg-zinc-950/40 border-zinc-900 space-y-4">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Pricing Tiers</h3>
              <div className="space-y-2.5">
                <div className="flex items-center justify-between border-b border-zinc-900 pb-2">
                  <span className="text-xs font-semibold text-zinc-400">VIP Sections</span>
                  <span className="text-sm font-extrabold text-white">{formatCurrency(concert.price_tiers.vip)}</span>
                </div>
                <div className="flex items-center justify-between border-b border-zinc-900 pb-2">
                  <span className="text-xs font-semibold text-zinc-400">Premium Sections</span>
                  <span className="text-sm font-extrabold text-white">{formatCurrency(concert.price_tiers.premium)}</span>
                </div>
                <div className="flex items-center justify-between pb-1">
                  <span className="text-xs font-semibold text-zinc-400">Standard Sections</span>
                  <span className="text-sm font-extrabold text-white">{formatCurrency(concert.price_tiers.standard)}</span>
                </div>
              </div>
            </GlassCard>

            {/* Artist Detail Card */}
            {concert.artist && (
              <GlassCard className="bg-zinc-950/40 border-zinc-900 space-y-4">
                <div className="flex items-center space-x-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img 
                    src={concert.artist.image_url} 
                    alt={concert.artist.name} 
                    className="h-16 w-16 rounded-2xl object-cover border border-zinc-800"
                  />
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">Artist Spotlight</span>
                    <h4 className="text-base font-extrabold text-white">{concert.artist.name}</h4>
                    <span className="inline-block px-2 py-0.5 rounded-full bg-zinc-800 border border-zinc-700/50 text-[10px] font-semibold text-zinc-400 mt-1">
                      {concert.artist.genre}
                    </span>
                  </div>
                </div>
                <p className="text-xs text-zinc-400 leading-relaxed pt-2 border-t border-zinc-900/60">
                  {concert.artist.bio}
                </p>
              </GlassCard>
            )}

          </div>

        </div>

      </div>
    </div>
  );
}
