'use client';

import React from 'react';
import Link from 'next/link';
import { Calendar, MapPin, Music } from 'lucide-react';
import { Concert } from '../../types';
import { formatCurrency, formatDate } from '../../lib/utils';
import GlassCard from '../common/glass-card';

interface ConcertCardProps {
  concert: Concert;
}

export default function ConcertCard({ concert }: ConcertCardProps) {
  const minPrice = Math.min(
    concert.price_tiers.standard,
    concert.price_tiers.premium,
    concert.price_tiers.vip
  );

  return (
    <GlassCard className="flex flex-col h-full overflow-hidden p-0 bg-zinc-950/40 border border-zinc-900 group">
      {/* Banner Image */}
      <div className="relative h-48 w-full overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 to-transparent z-10" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img 
          src={concert.banner_url} 
          alt={concert.title} 
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <span className="absolute top-4 left-4 z-20 inline-flex items-center rounded-full bg-indigo-500/20 px-2.5 py-0.5 text-xs font-semibold text-indigo-300 border border-indigo-500/30 backdrop-blur-md">
          {concert.category}
        </span>
      </div>

      {/* Info Body */}
      <div className="flex flex-col flex-grow p-5 space-y-4">
        <div className="space-y-1.5">
          <h3 className="text-lg font-bold tracking-tight text-white group-hover:text-indigo-400 transition-colors">
            {concert.title}
          </h3>
          <p className="text-xs text-zinc-400 flex items-center space-x-1.5">
            <Music className="h-3.5 w-3.5 text-indigo-400" />
            <span>by {concert.artist?.name}</span>
          </p>
        </div>

        <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed">
          {concert.description}
        </p>

        {/* Date and Location info */}
        <div className="space-y-2 border-t border-zinc-900 pt-4 text-xs text-zinc-400">
          <div className="flex items-center space-x-2">
            <Calendar className="h-4 w-4 text-zinc-500" />
            <span>{formatDate(concert.date)}</span>
          </div>
          <div className="flex items-center space-x-2">
            <MapPin className="h-4 w-4 text-zinc-500" />
            <span className="truncate">{concert.venue?.name} — {concert.venue?.city}, {concert.venue?.state}</span>
          </div>
        </div>

        {/* Action Footer */}
        <div className="flex items-center justify-between border-t border-zinc-900 pt-4 mt-auto">
          <div>
            <span className="text-[10px] uppercase font-bold tracking-widest text-zinc-500">From</span>
            <p className="text-base font-extrabold text-white">{formatCurrency(minPrice)}</p>
          </div>
          <Link 
            href={`/concerts/${concert.id}`}
            className="inline-flex h-9 items-center justify-center rounded-lg bg-zinc-100 hover:bg-white text-zinc-950 px-4 text-xs font-semibold tracking-wide transition-all shadow-[0_4px_12px_rgba(255,255,255,0.08)] hover:shadow-[0_4px_20px_rgba(255,255,255,0.18)]"
          >
            Get Tickets
          </Link>
        </div>
      </div>
    </GlassCard>
  );
}
