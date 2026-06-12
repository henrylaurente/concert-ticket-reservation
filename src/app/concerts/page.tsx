'use client';

import React, { useState, useEffect } from 'react';
import { getConcerts, getArtists, getVenues } from '../../lib/db-adapter';
import { Concert, Artist, Venue } from '../../types';
import ConcertCard from '../../components/concerts/concert-card';
import { Search, SlidersHorizontal, HelpCircle } from 'lucide-react';

export default function ConcertsPage() {
  const [concerts, setConcerts] = useState<Concert[]>([]);
  const [artists, setArtists] = useState<Artist[]>([]);
  const [venues, setVenues] = useState<Venue[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedArtist, setSelectedArtist] = useState<string>('All');
  const [selectedVenue, setSelectedVenue] = useState<string>('All');

  // Load Data
  useEffect(() => {
    async function loadData() {
      try {
        const [cData, aData, vData] = await Promise.all([
          getConcerts(),
          getArtists(),
          getVenues()
        ]);
        setConcerts(cData);
        setArtists(aData);
        setVenues(vData);
      } catch (err) {
        console.error('Failed to load concerts page data:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  // Filter computations
  const filteredConcerts = concerts.filter(c => {
    const matchesSearch = c.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          c.artist?.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          c.venue?.name.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = selectedCategory === 'All' || c.category === selectedCategory;
    const matchesArtist = selectedArtist === 'All' || c.artist_id === selectedArtist;
    const matchesVenue = selectedVenue === 'All' || c.venue_id === selectedVenue;

    return matchesSearch && matchesCategory && matchesArtist && matchesVenue;
  });

  const categories = ['All', ...Array.from(new Set(concerts.map(c => c.category)))];

  return (
    <div className="flex-grow min-h-screen py-10 bg-zinc-950">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Header Block */}
        <div className="space-y-3">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white bg-gradient-to-r from-zinc-100 to-zinc-400 bg-clip-text text-transparent">
            Discover Live Concerts
          </h1>
          <p className="text-sm text-zinc-400 max-w-2xl leading-relaxed">
            Reserve premium seats, experience state-of-the-art stage layouts, and purchase authentic digital tickets to the most anticipated musical events.
          </p>
        </div>

        {/* Filters Panel */}
        <div className="rounded-2xl border border-zinc-900 bg-zinc-950/40 p-4 sm:p-6 space-y-4 shadow-xl backdrop-blur-lg">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            
            {/* Search Input */}
            <div className="md:col-span-2 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
              <input
                type="text"
                placeholder="Search concerts, artists, or venues..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-11 pl-10 pr-4 rounded-xl border border-zinc-800 bg-zinc-900/30 text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-indigo-500/50 text-sm transition-all"
              />
            </div>

            {/* Artist Filter */}
            <div className="relative">
              <select
                value={selectedArtist}
                onChange={(e) => setSelectedArtist(e.target.value)}
                className="w-full h-11 px-4 rounded-xl border border-zinc-800 bg-zinc-900/30 text-zinc-300 focus:outline-none focus:border-indigo-500/50 text-sm transition-all appearance-none cursor-pointer"
              >
                <option value="All" className="bg-zinc-950">All Artists</option>
                {artists.map(a => (
                  <option key={a.id} value={a.id} className="bg-zinc-950">{a.name}</option>
                ))}
              </select>
              <SlidersHorizontal className="absolute right-4 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-500 pointer-events-none" />
            </div>

            {/* Venue Filter */}
            <div className="relative">
              <select
                value={selectedVenue}
                onChange={(e) => setSelectedVenue(e.target.value)}
                className="w-full h-11 px-4 rounded-xl border border-zinc-800 bg-zinc-900/30 text-zinc-300 focus:outline-none focus:border-indigo-500/50 text-sm transition-all appearance-none cursor-pointer"
              >
                <option value="All" className="bg-zinc-950">All Venues</option>
                {venues.map(v => (
                  <option key={v.id} value={v.id} className="bg-zinc-950">{v.name}</option>
                ))}
              </select>
              <SlidersHorizontal className="absolute right-4 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-500 pointer-events-none" />
            </div>

          </div>

          {/* Categories Tab Pill filters */}
          {categories.length > 1 && (
            <div className="flex flex-wrap gap-2 pt-2 border-t border-zinc-900">
              {categories.map((cat, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedCategory(cat)}
                  className={`h-8 px-4 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-zinc-100 text-zinc-950 shadow-md shadow-white/5'
                      : 'border border-zinc-900 bg-zinc-950 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Concerts Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map(n => (
              <div key={n} className="h-96 rounded-2xl bg-zinc-900/30 border border-zinc-900/80 animate-pulse flex flex-col justify-between p-6">
                <div className="h-44 w-full bg-zinc-900/60 rounded-xl" />
                <div className="space-y-3 mt-4">
                  <div className="h-4 w-2/3 bg-zinc-900/60 rounded" />
                  <div className="h-3 w-1/2 bg-zinc-900/60 rounded" />
                </div>
                <div className="h-8 w-24 bg-zinc-900/60 rounded self-end mt-4" />
              </div>
            ))}
          </div>
        ) : filteredConcerts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredConcerts.map(c => (
              <div key={c.id}>
                <ConcertCard concert={c} />
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center border border-dashed border-zinc-900 rounded-3xl py-20 px-4 space-y-4 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-zinc-900 text-zinc-500">
              <HelpCircle className="h-6 w-6" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-bold text-white">No Concerts Found</h3>
              <p className="text-xs text-zinc-500 max-w-sm">
                Try widening your search terms or selecting a different artist or category filter.
              </p>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
