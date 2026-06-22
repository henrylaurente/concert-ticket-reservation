'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/auth-context';
import { getAdminStats, saveConcert, deleteConcert, getArtists, getVenues, getConcerts } from '../../lib/db-adapter';
import { AdminStats, Artist, Venue, Concert } from '../../types';
import { formatCurrency } from '../../lib/utils';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  AreaChart, Area
} from 'recharts';
import { ShieldAlert, DollarSign, Ticket, TrendingUp, Music, Plus, Trash, Edit, CheckCircle } from 'lucide-react';
import GlassCard from '../../components/common/glass-card';

export default function AdminDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'manage'>('overview');

  // Concert management form states
  const [concerts, setConcerts] = useState<Concert[]>([]);
  const [artists, setArtists] = useState<Artist[]>([]);
  const [venues, setVenues] = useState<Venue[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState('');
  const [artistId, setArtistId] = useState('');
  const [venueId, setVenueId] = useState('');
  const [category, setCategory] = useState('Synthwave');
  const [vipPrice, setVipPrice] = useState(150);
  const [premiumPrice, setPremiumPrice] = useState(90);
  const [standardPrice, setStandardPrice] = useState(40);
  
  const [editorConcertId, setEditorConcertId] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  useEffect(() => {
    if (user?.role !== 'admin') {
      Promise.resolve().then(() => setLoading(false));
      return;
    }

    async function loadStats() {
      try {
        const adminData = await getAdminStats();
        setStats(adminData);
        
        const cData = await getConcerts();
        setConcerts(cData);
        
        const aData = await getArtists();
        const vData = await getVenues();
        setArtists(aData);
        setVenues(vData);

        if (aData.length > 0) setArtistId(aData[0].id);
        if (vData.length > 0) setVenueId(vData[0].id);
      } catch (err) {
        console.error('Failed to load admin stats:', err);
      } finally {
        setLoading(false);
      }
    }
    loadStats();
  }, [user]);

  const handleCreateOrUpdateConcert = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const concertData: Partial<Concert> = {
      title,
      description,
      date: new Date(date).toISOString(),
      artist_id: artistId,
      venue_id: venueId,
      category,
      status: 'published',
      banner_url: category === 'Synthwave' 
        ? 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=1200' 
        : category === 'Pop' 
          ? 'https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?w=1200'
          : 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=1200',
      price_tiers: {
        vip: Number(vipPrice),
        premium: Number(premiumPrice),
        standard: Number(standardPrice)
      }
    };

    if (editorConcertId) {
      concertData.id = editorConcertId;
    }

    try {
      await saveConcert(concertData);
      
      // Reset form
      setTitle('');
      setDescription('');
      setDate('');
      setEditorConcertId(null);
      if (artists.length > 0) setArtistId(artists[0].id);
      if (venues.length > 0) setVenueId(venues[0].id);
      setCategory('Synthwave');
      setVipPrice(150);
      setPremiumPrice(90);
      setStandardPrice(40);
      setSubmitSuccess(true);
      
      // Reload stats/activity
      const adminData = await getAdminStats();
      setStats(adminData);
      const cData = await getConcerts();
      setConcerts(cData);
      
      setTimeout(() => setSubmitSuccess(false), 3000);
    } catch (err) {
      console.error('Concert save failed:', err);
    }
  };

  const handleDeleteConcert = async (concertId: string) => {
    if (!confirm('Are you sure you want to delete this concert?')) return;
    try {
      await deleteConcert(concertId);
      const adminData = await getAdminStats();
      setStats(adminData);
      const cData = await getConcerts();
      setConcerts(cData);
    } catch (err) {
      console.error('Concert deletion failed:', err);
    }
  };

  if (loading) {
    return (
      <div className="flex-grow min-h-screen bg-zinc-950 flex flex-col items-center justify-center space-y-4">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent" />
        <span className="text-xs text-zinc-500 font-semibold tracking-wider uppercase">Loading Admin Console...</span>
      </div>
    );
  }

  // Access Control Notice
  if (!user || user.role !== 'admin') {
    return (
      <div className="flex-grow min-h-screen bg-zinc-950 flex flex-col items-center justify-center space-y-5 text-center px-4">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400">
          <ShieldAlert className="h-7 w-7" />
        </div>
        <div className="space-y-1 max-w-sm">
          <h1 className="text-xl font-bold text-white">Administrator View Only</h1>
          <p className="text-xs text-zinc-500 leading-relaxed">
            Your current account type does not have access permissions. Use the profile dropdown in the navigation header to switch your role to **Admin**.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-grow min-h-screen bg-zinc-950 py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Header Block */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 border-b border-zinc-900 pb-6">
          <div className="space-y-1">
            <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
              <span>Admin Console</span>
              <span className="inline-flex items-center rounded-full bg-indigo-500/20 px-2 py-0.5 text-[10px] font-medium text-indigo-400 border border-indigo-500/30">
                Host Level
              </span>
            </h1>
            <p className="text-xs text-zinc-400">Track total revenue, manage ticket sales and customize upcoming concerts.</p>
          </div>

          {/* Sub Navigation */}
          <div className="flex bg-zinc-900/40 p-1 rounded-xl border border-zinc-900 self-start">
            <button
              onClick={() => setActiveTab('overview')}
              className={`h-8 px-4 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeTab === 'overview' ? 'bg-zinc-100 text-zinc-950 shadow' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Sales Analytics
            </button>
            <button
              onClick={() => setActiveTab('manage')}
              className={`h-8 px-4 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeTab === 'manage' ? 'bg-zinc-100 text-zinc-950 shadow' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Concert Creator
            </button>
          </div>
        </div>

        {stats && activeTab === 'overview' && (
          <div className="space-y-8">
            {/* KPI Metrics */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <GlassCard className="bg-zinc-950/40 border-zinc-900 flex items-center gap-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                  <DollarSign className="h-5 w-5" />
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-zinc-500">Total Revenue</span>
                  <p className="text-xl font-extrabold text-white">{formatCurrency(stats.totalRevenue)}</p>
                </div>
              </GlassCard>

              <GlassCard className="bg-zinc-950/40 border-zinc-900 flex items-center gap-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
                  <Ticket className="h-5 w-5" />
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-zinc-500">Tickets Sold</span>
                  <p className="text-xl font-extrabold text-white">{stats.totalTicketsSold}</p>
                </div>
              </GlassCard>

              <GlassCard className="bg-zinc-950/40 border-zinc-900 flex items-center gap-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400">
                  <TrendingUp className="h-5 w-5" />
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-zinc-500">Avg Occupancy</span>
                  <p className="text-xl font-extrabold text-white">{stats.occupancyRate}%</p>
                </div>
              </GlassCard>

              <GlassCard className="bg-zinc-950/40 border-zinc-900 flex items-center gap-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-zinc-800 border border-zinc-700 text-zinc-300">
                  <Music className="h-5 w-5" />
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-zinc-500">Active Shows</span>
                  <p className="text-xl font-extrabold text-white">{stats.totalConcerts}</p>
                </div>
              </GlassCard>
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Revenue Timeline */}
              <GlassCard className="bg-zinc-950/40 border-zinc-900 lg:col-span-8 space-y-4">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">Revenue Timeline</h3>
                <div className="h-72 w-full text-xs">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={stats.revenueByDate} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2}/>
                          <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                      <XAxis dataKey="date" stroke="#71717a" />
                      <YAxis stroke="#71717a" />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '12px' }}
                        itemStyle={{ color: '#fff' }}
                      />
                      <Area type="monotone" dataKey="revenue" stroke="#6366f1" strokeWidth={2.5} fillOpacity={1} fill="url(#colorRevenue)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </GlassCard>

              {/* Category Sales Distribution */}
              <GlassCard className="bg-zinc-950/40 border-zinc-900 lg:col-span-4 space-y-4">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">Sales by Genre</h3>
                <div className="h-72 w-full text-xs">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={stats.salesByCategory} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                      <XAxis dataKey="name" stroke="#71717a" />
                      <YAxis stroke="#71717a" />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '12px' }}
                        itemStyle={{ color: '#fff' }}
                      />
                      <Bar dataKey="value" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </GlassCard>
            </div>

            {/* Audit Logs & Bookings */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              
              {/* Recent Bookings */}
              <GlassCard className="bg-zinc-950/40 border-zinc-900 lg:col-span-7 p-0 overflow-hidden">
                <div className="p-5 border-b border-zinc-900">
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">Recent Orders</h3>
                </div>
                <div className="divide-y divide-zinc-900 text-xs">
                  {stats.recentBookings.map(b => (
                    <div key={b.id} className="flex justify-between items-center p-4">
                      <div className="space-y-0.5">
                        <p className="font-semibold text-zinc-200">{b.customerName}</p>
                        <p className="text-[10px] text-zinc-500">{b.concertTitle}</p>
                      </div>
                      <div className="text-right space-y-1">
                        <p className="font-bold text-white">{formatCurrency(b.amount)}</p>
                        <span className="inline-flex items-center rounded-full bg-emerald-500/10 px-1.5 py-0.2 text-[8px] font-semibold text-emerald-400 border border-emerald-500/20 capitalize">
                          {b.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </GlassCard>

              {/* Real-time Activity Logs */}
              <GlassCard className="bg-zinc-950/40 border-zinc-900 lg:col-span-5 p-0 overflow-hidden">
                <div className="p-5 border-b border-zinc-900">
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">System Activity Logs</h3>
                </div>
                <div className="p-4 space-y-3 max-h-72 overflow-y-auto scrollbar-thin">
                  {stats.activityLogs.map(log => (
                    <div key={log.id} className="text-[11px] leading-relaxed border-b border-zinc-900/50 pb-2">
                      <div className="flex justify-between text-[10px] text-zinc-500">
                        <span className="font-semibold text-zinc-400">{log.user_name} ({log.action})</span>
                        <span>{new Date(log.created_at).toLocaleTimeString()}</span>
                      </div>
                      <p className="text-zinc-300 mt-0.5">{log.details}</p>
                    </div>
                  ))}
                </div>
              </GlassCard>

            </div>

          </div>
        )}

        {/* Concert Creator tab view */}
        {stats && activeTab === 'manage' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Create Concert Form */}
            <GlassCard className="bg-zinc-950/40 border-zinc-900 lg:col-span-5 space-y-5">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                {editorConcertId ? 'Edit Concert' : 'Create New Concert'}
              </h3>
              
              <form onSubmit={handleCreateOrUpdateConcert} className="space-y-4">
                
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-zinc-400">Concert Title</label>
                  <input
                    type="text"
                    required
                    placeholder="E.g., Acoustic Waves Tour"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-zinc-800 bg-zinc-900/40 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-indigo-500/50"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-zinc-400">Description</label>
                  <textarea
                    required
                    rows={3}
                    placeholder="Enter short event outline..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full p-3 rounded-lg border border-zinc-800 bg-zinc-900/40 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-indigo-500/50 resize-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-zinc-400">Artist</label>
                    <select
                      value={artistId}
                      onChange={(e) => setArtistId(e.target.value)}
                      className="w-full h-10 px-3 rounded-lg border border-zinc-800 bg-zinc-900/40 text-xs text-zinc-300 focus:outline-none focus:border-indigo-500/50 cursor-pointer"
                    >
                      {artists.map(a => (
                        <option key={a.id} value={a.id} className="bg-zinc-950">{a.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-zinc-400">Venue</label>
                    <select
                      value={venueId}
                      onChange={(e) => setVenueId(e.target.value)}
                      className="w-full h-10 px-3 rounded-lg border border-zinc-800 bg-zinc-900/40 text-xs text-zinc-300 focus:outline-none focus:border-indigo-500/50 cursor-pointer"
                    >
                      {venues.map(v => (
                        <option key={v.id} value={v.id} className="bg-zinc-950">{v.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-zinc-400">Date & Time</label>
                    <input
                      type="datetime-local"
                      required
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full h-10 px-3 rounded-lg border border-zinc-800 bg-zinc-900/40 text-xs text-zinc-300 focus:outline-none focus:border-indigo-500/50 cursor-pointer"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-zinc-400">Category/Genre</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full h-10 px-3 rounded-lg border border-zinc-800 bg-zinc-900/40 text-xs text-zinc-300 focus:outline-none focus:border-indigo-500/50 cursor-pointer"
                    >
                      <option value="Synthwave" className="bg-zinc-950">Synthwave</option>
                      <option value="Pop" className="bg-zinc-950">Pop</option>
                      <option value="EDM" className="bg-zinc-950">EDM</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2 border-t border-zinc-900 pt-3">
                  <label className="text-[10px] uppercase font-bold text-zinc-400 block mb-1">Pricing Tiers ($)</label>
                  <div className="grid grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <span className="text-[9px] text-zinc-500 block">VIP</span>
                      <input 
                        type="number" 
                        value={vipPrice}
                        onChange={(e) => setVipPrice(Number(e.target.value))}
                        className="w-full h-9 px-2 rounded-lg border border-zinc-800 bg-zinc-900/40 text-xs text-white text-center"
                      />
                    </div>
                    <div className="space-y-1">
                      <span className="text-[9px] text-zinc-500 block">Premium</span>
                      <input 
                        type="number" 
                        value={premiumPrice}
                        onChange={(e) => setPremiumPrice(Number(e.target.value))}
                        className="w-full h-9 px-2 rounded-lg border border-zinc-800 bg-zinc-900/40 text-xs text-white text-center"
                      />
                    </div>
                    <div className="space-y-1">
                      <span className="text-[9px] text-zinc-500 block">Standard</span>
                      <input 
                        type="number" 
                        value={standardPrice}
                        onChange={(e) => setStandardPrice(Number(e.target.value))}
                        className="w-full h-9 px-2 rounded-lg border border-zinc-800 bg-zinc-900/40 text-xs text-white text-center"
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-zinc-900 flex justify-end gap-2">
                  {editorConcertId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditorConcertId(null);
                        setTitle('');
                        setDescription('');
                        setDate('');
                        if (artists.length > 0) setArtistId(artists[0].id);
                        if (venues.length > 0) setVenueId(venues[0].id);
                        setCategory('Synthwave');
                        setVipPrice(150);
                        setPremiumPrice(90);
                        setStandardPrice(40);
                      }}
                      className="h-9 px-4 rounded-lg bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-zinc-300 text-xs font-semibold cursor-pointer transition-all"
                    >
                      Cancel
                    </button>
                  )}
                  <button
                    type="submit"
                    className="h-9 px-5 rounded-lg bg-indigo-500 hover:bg-indigo-600 text-white text-xs font-semibold uppercase tracking-wider cursor-pointer transition-all flex items-center gap-1.5"
                  >
                    <Plus className="h-4 w-4" />
                    <span>{editorConcertId ? 'Save Concert' : 'Add Concert'}</span>
                  </button>
                </div>

                {submitSuccess && (
                  <p className="text-xs text-emerald-400 font-semibold text-center flex items-center justify-center gap-1">
                    <CheckCircle className="h-3.5 w-3.5" />
                    <span>Concert saved successfully!</span>
                  </p>
                )}

              </form>
            </GlassCard>

            {/* Concert List Manager */}
            <GlassCard className="bg-zinc-950/40 border-zinc-900 lg:col-span-7 p-0 overflow-hidden">
              <div className="p-5 border-b border-zinc-900">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">Scheduled Concerts</h3>
              </div>
              <div className="divide-y divide-zinc-900 text-xs">
                {stats.totalConcerts > 0 ? (
                  concerts.map(c => (
                    <div key={c.id} className="flex justify-between items-center p-4">
                      <div className="space-y-0.5">
                        <p className="font-semibold text-zinc-200">{c.title}</p>
                        <p className="text-[10px] text-zinc-500">{c.venue?.name} — {new Date(c.date).toLocaleDateString()}</p>
                      </div>
                      
                      {/* CRUD controls */}
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => {
                            setEditorConcertId(c.id);
                            setTitle(c.title);
                            setDescription(c.description);
                            // Format date for datetime-local value
                            const dateObj = new Date(c.date);
                            dateObj.setMinutes(dateObj.getMinutes() - dateObj.getTimezoneOffset());
                            setDate(dateObj.toISOString().slice(0, 16));
                            setArtistId(c.artist_id);
                            setVenueId(c.venue_id);
                            setCategory(c.category);
                            setVipPrice(c.price_tiers.vip);
                            setPremiumPrice(c.price_tiers.premium);
                            setStandardPrice(c.price_tiers.standard);
                          }}
                          className="h-8 w-8 rounded-lg border border-zinc-800 bg-zinc-900/40 hover:text-white flex items-center justify-center transition-colors cursor-pointer text-zinc-400"
                          title="Edit Concert"
                        >
                          <Edit className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteConcert(c.id)}
                          className="h-8 w-8 rounded-lg border border-zinc-800 bg-zinc-900/40 hover:bg-red-500/10 text-zinc-400 hover:text-red-400 flex items-center justify-center transition-colors cursor-pointer"
                          title="Delete Concert"
                        >
                          <Trash className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-zinc-500 p-6 text-center">No scheduled concerts. Add one on the left.</p>
                )}
              </div>
            </GlassCard>

          </div>
        )}

      </div>
    </div>
  );
}
