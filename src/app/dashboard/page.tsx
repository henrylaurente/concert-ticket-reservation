'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/auth-context';
import { getMockBookings, getMockConcerts, getMockTickets } from '../../lib/mock-data';
import { Booking, Concert, Ticket as TicketType } from '../../types';
import { formatDate, formatCurrency } from '../../lib/utils';
import { MapPin, Ticket, Settings, History, Lock, ExternalLink } from 'lucide-react';
import Link from 'next/link';
import GlassCard from '../../components/common/glass-card';

export default function UserDashboard() {
  const { user, register } = useAuth();
  const [activeTab, setActiveTab] = useState<'tickets' | 'history' | 'settings'>('tickets');
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [concerts, setConcerts] = useState<Concert[]>([]);
  const [tickets, setTickets] = useState<TicketType[]>([]);
  
  // Profile settings state
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('guest@example.com');
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    if (!user) return;
    Promise.resolve().then(() => {
      setFullName(user.full_name);

      // Load user bookings
      const allBookings = getMockBookings();
      const userBookings = allBookings.filter(b => b.user_id === user.id && b.status === 'confirmed');
      setBookings(userBookings);

      const allConcerts = getMockConcerts();
      setConcerts(allConcerts);

      const allTickets = getMockTickets();
      const bookingIds = userBookings.map(b => b.id);
      const userTickets = allTickets.filter(t => bookingIds.includes(t.booking_id));
      setTickets(userTickets);
    });
  }, [user]);

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    register(email, fullName); // Updates session details
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  if (!user) {
    return (
      <div className="flex-grow min-h-screen bg-zinc-950 flex flex-col items-center justify-center space-y-4 text-center px-4">
        <div className="h-12 w-12 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-500">
          <Lock className="h-6 w-6 text-indigo-400" />
        </div>
        <h3 className="text-xl font-bold text-white font-sans">Authentication Required</h3>
        <p className="text-sm text-zinc-500 max-w-xs leading-relaxed">
          Please sign in to your customer account to view your reservations and ticket keys.
        </p>
        <Link 
          href="/auth/login"
          className="h-10 px-6 rounded-lg bg-indigo-500 hover:bg-indigo-600 text-white font-semibold text-xs tracking-wider uppercase flex items-center justify-center transition-colors"
        >
          Sign In
        </Link>
      </div>
    );
  }

  // Filter user bookings into upcoming vs past events
  const now = new Date().getTime();
  const upcomingBookings = bookings.filter(b => {
    const concert = concerts.find(c => c.id === b.concert_id);
    return concert && new Date(concert.date).getTime() > now;
  });

  const pastBookings = bookings.filter(b => {
    const concert = concerts.find(c => c.id === b.concert_id);
    return concert && new Date(concert.date).getTime() <= now;
  });

  return (
    <div className="flex-grow min-h-screen bg-zinc-950 py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* User Card Header */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6 border-b border-zinc-900 pb-8">
          <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
            <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-xl font-extrabold text-white shadow-lg overflow-hidden">
              {user.avatar_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={user.avatar_url} alt="" className="h-full w-full object-cover" />
              ) : (
                user.full_name.charAt(0)
              )}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">{user.full_name}</h1>
              <p className="text-xs text-zinc-500 capitalize">{user.role} Member since June 2026</p>
            </div>
          </div>

          {/* Tab Menu Selector */}
          <div className="flex bg-zinc-900/40 p-1.5 rounded-xl border border-zinc-900">
            <button
              onClick={() => setActiveTab('tickets')}
              className={`h-9 px-4 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                activeTab === 'tickets' ? 'bg-zinc-100 text-zinc-950 shadow' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Ticket className="h-3.5 w-3.5" />
              <span>My Tickets ({upcomingBookings.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`h-9 px-4 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                activeTab === 'history' ? 'bg-zinc-100 text-zinc-950 shadow' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <History className="h-3.5 w-3.5" />
              <span>History</span>
            </button>
            <button
              onClick={() => setActiveTab('settings')}
              className={`h-9 px-4 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                activeTab === 'settings' ? 'bg-zinc-100 text-zinc-950 shadow' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Settings className="h-3.5 w-3.5" />
              <span>Settings</span>
            </button>
          </div>
        </div>

        {/* Dynamic Tab Body */}
        {activeTab === 'tickets' && (
          <div className="space-y-6">
            <h2 className="text-lg font-bold text-white uppercase tracking-wider">Upcoming Events</h2>
            {upcomingBookings.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {upcomingBookings.map(b => {
                  const concert = concerts.find(c => c.id === b.concert_id)!;
                  const bTickets = tickets.filter(t => t.booking_id === b.id);
                  return (
                    <GlassCard key={b.id} className="bg-zinc-950/40 border-zinc-900 flex flex-col justify-between h-56">
                      <div className="flex gap-4">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img 
                          src={concert.banner_url} 
                          alt="" 
                          className="h-16 w-20 object-cover rounded-xl border border-zinc-800"
                        />
                        <div className="space-y-1 overflow-hidden">
                          <span className="text-[9px] uppercase font-bold text-indigo-400 tracking-wider">{concert.category}</span>
                          <h3 className="text-sm font-bold text-white truncate">{concert.title}</h3>
                          <div className="flex items-center space-x-1.5 text-xs text-zinc-400">
                            <MapPin className="h-3.5 w-3.5 text-zinc-500" />
                            <span className="truncate">{concert.venue?.name}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between border-t border-zinc-900/60 pt-4 mt-auto">
                        <div className="text-xs text-zinc-500">
                          <span className="block text-[9px] font-bold uppercase tracking-wider">Date</span>
                          <span>{formatDate(concert.date)}</span>
                        </div>
                        <div className="text-xs text-zinc-500 text-right">
                          <span className="block text-[9px] font-bold uppercase tracking-wider">Seats ({bTickets.length})</span>
                          <span>Order: <span className="font-mono text-zinc-300 font-semibold">{b.id}</span></span>
                        </div>
                      </div>

                      <div className="pt-4 flex justify-end">
                        <Link
                          href={`/booking/confirmation/${b.id}`}
                          className="inline-flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 font-semibold transition-colors"
                        >
                          <span>View Ticket QR Codes</span>
                          <ExternalLink className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </GlassCard>
                  );
                })}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center border border-dashed border-zinc-900 rounded-3xl py-16 px-4 space-y-3 text-center">
                <Ticket className="h-8 w-8 text-zinc-600" />
                <div className="space-y-0.5">
                  <h4 className="text-sm font-bold text-zinc-300">No Active Tickets</h4>
                  <p className="text-xs text-zinc-500">You do not have any upcoming concert reservations.</p>
                </div>
                <Link
                  href="/concerts"
                  className="inline-flex h-9 items-center justify-center rounded-lg bg-zinc-900 border border-zinc-800 hover:bg-zinc-850 px-4 text-xs font-semibold tracking-wider text-zinc-300 uppercase transition-all"
                >
                  Find Concerts
                </Link>
              </div>
            )}
          </div>
        )}

        {activeTab === 'history' && (
          <div className="space-y-6">
            <h2 className="text-lg font-bold text-white uppercase tracking-wider">Booking History</h2>
            {pastBookings.length > 0 ? (
              <GlassCard className="bg-zinc-950/40 border-zinc-900 p-0 overflow-hidden">
                <div className="divide-y divide-zinc-900">
                  {pastBookings.map(b => {
                    const concert = concerts.find(c => c.id === b.concert_id)!;
                    return (
                      <div key={b.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-5 gap-4">
                        <div className="flex gap-4 items-center">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img 
                            src={concert.banner_url} 
                            alt="" 
                            className="h-10 w-12 object-cover rounded-lg border border-zinc-800 hidden sm:block"
                          />
                          <div className="space-y-0.5">
                            <h4 className="text-xs font-bold text-zinc-200">{concert.title}</h4>
                            <p className="text-[10px] text-zinc-500">Ordered: {new Date(b.created_at).toLocaleDateString()}</p>
                          </div>
                        </div>
                        <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto text-xs">
                          <span className="text-zinc-500">Order ID: <span className="font-mono text-zinc-400">{b.id}</span></span>
                          <span className="font-bold text-zinc-300">{formatCurrency(b.total_price)}</span>
                          <span className="inline-flex items-center rounded-full bg-zinc-900 px-2 py-0.5 text-[9px] font-semibold text-zinc-500 border border-zinc-800">
                            Archived
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </GlassCard>
            ) : (
              <div className="flex flex-col items-center justify-center border border-dashed border-zinc-900 rounded-3xl py-16 px-4 space-y-3 text-center">
                <History className="h-8 w-8 text-zinc-600" />
                <div className="space-y-0.5">
                  <h4 className="text-sm font-bold text-zinc-300">No Booking Records</h4>
                  <p className="text-xs text-zinc-500">You have no historical transactions on record.</p>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="space-y-6 max-w-xl">
            <h2 className="text-lg font-bold text-white uppercase tracking-wider">Profile Settings</h2>
            <GlassCard className="bg-zinc-950/40 border-zinc-900">
              <form onSubmit={handleProfileSave} className="space-y-4">
                
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-bold text-zinc-400">Full Name</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-zinc-800 bg-zinc-900/40 text-xs focus:outline-none focus:border-indigo-500/50 text-white"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-bold text-zinc-400">Email Address</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-zinc-800 bg-zinc-900/40 text-xs focus:outline-none focus:border-indigo-500/50 text-white"
                  />
                </div>

                <div className="pt-4 border-t border-zinc-900 flex justify-end">
                  <button
                    type="submit"
                    className="h-10 px-5 rounded-lg bg-indigo-500 hover:bg-indigo-600 text-white text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
                  >
                    Save Changes
                  </button>
                </div>

                {saveSuccess && (
                  <p className="text-xs text-center text-emerald-400 font-semibold mt-2">
                    Profile updated successfully!
                  </p>
                )}

              </form>
            </GlassCard>
          </div>
        )}

      </div>
    </div>
  );
}
