'use client';

import React, { useState, useEffect } from 'react';
import { getSeatStatuses } from '../../lib/db-adapter';
import { SeatStatusInfo } from '../../types';
import { useCart } from '../../context/cart-context';
import { useAuth } from '../../context/auth-context';
import { formatCurrency } from '../../lib/utils';
import { Info, ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';
import { motion } from 'framer-motion';
import Link from 'next/link';

interface SeatMapProps {
  concertId: string;
}

export default function SeatMap({ concertId }: SeatMapProps) {
  const { user } = useAuth();
  const { items, addToCart, removeFromCart } = useCart();
  const [seats, setSeats] = useState<SeatStatusInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Map viewport scale control for responsive zoom
  const [zoomScale, setZoomScale] = useState(1);
  const [selectedSection, setSelectedSection] = useState<string>('All');

  // Load seats
  useEffect(() => {
    async function loadSeats() {
      try {
        const statuses = await getSeatStatuses(concertId);
        setSeats(statuses);
      } catch (err) {
        console.error('Failed to load seat layout:', err);
        setError('Unable to load seat layout map.');
      } finally {
        setLoading(false);
      }
    }
    loadSeats();
    
    // Poll seats every 8 seconds to simulate real-time updates from other users!
    const poll = setInterval(loadSeats, 8000);
    return () => clearInterval(poll);
  }, [concertId]);

  const handleSeatClick = (seat: SeatStatusInfo) => {
    if (seat.status === 'booked') return;
    if (seat.status === 'locked' && seat.lockedBy !== user?.id) return;

    const isAlreadySelected = items.some(i => i.seatId === seat.seat_id);

    if (isAlreadySelected) {
      removeFromCart(seat.seat_id);
    } else {
      addToCart(concertId, {
        seatId: seat.seat_id,
        category: seat.category,
        price: seat.price,
        section: seat.section,
        rowNum: seat.row_num,
        seatNum: seat.seat_num
      });
    }
  };

  const handleZoom = (type: 'in' | 'out' | 'reset') => {
    if (type === 'in') setZoomScale(prev => Math.min(prev + 0.2, 2));
    else if (type === 'out') setZoomScale(prev => Math.max(prev - 0.2, 0.6));
    else setZoomScale(1);
  };

  // Group seats by sections
  const sections = ['All', ...Array.from(new Set(seats.map(s => s.section)))];
  
  const filteredSeats = selectedSection === 'All' 
    ? seats 
    : seats.filter(s => s.section === selectedSection);

  // Layout calculations for coordinates inside SVG
  // Map rows: VIP = A, B; Premium = C, D, E; Standard = F, G, H, I, J
  const getSeatCoords = (seat: SeatStatusInfo) => {
    const rowCode = seat.row_num.charCodeAt(0) - 65; // A=0, B=1 etc.
    const seatIndex = seat.seat_num;
    
    // Create a curved fan layout
    // Center point of arc: (400, -250)
    // Radius increases per row:
    const baseRadius = 240;
    const rowSpacing = 28;
    const radius = baseRadius + rowCode * rowSpacing;

    // Angle spreads out based on seat index
    // Seats spread around center 90 degrees (from 45 to 135 degrees)
    // Find total seats in this section to align them nicely
    const siblings = seats.filter(s => s.section === seat.section && s.row_num === seat.row_num);
    const totalInRow = siblings.length;
    
    const startAngle = 45;
    const endAngle = 135;
    const angleRange = endAngle - startAngle;
    
    // Distribute angles
    const step = totalInRow > 1 ? angleRange / (totalInRow - 1) : 0;
    const angleDeg = startAngle + (seatIndex - 1) * step;
    const angleRad = (angleDeg * Math.PI) / 180;

    // Center coordinates
    const cx = 400;
    const cy = -80; // Arc center offset

    const x = cx + radius * Math.cos(angleRad);
    const y = cy + radius * Math.sin(angleRad);

    return { x, y };
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-80 space-y-4 border border-zinc-900 rounded-2xl bg-zinc-950/20">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent" />
        <span className="text-xs text-zinc-500 font-semibold tracking-wider uppercase">Constructing Seat Map...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-80 text-sm text-red-400 border border-zinc-900 rounded-2xl bg-zinc-950/20">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      
      {/* Controls Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-900 pb-4">
        
        {/* Section Filters */}
        <div className="flex gap-1 bg-zinc-900/40 p-1 rounded-xl border border-zinc-800/80">
          {sections.map((sec, idx) => (
            <button
              key={idx}
              onClick={() => setSelectedSection(sec)}
              className={`h-7 px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                selectedSection === sec
                  ? 'bg-zinc-100 text-zinc-950 shadow'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {sec}
            </button>
          ))}
        </div>

        {/* Zoom Controls */}
        <div className="flex items-center space-x-2">
          <button 
            onClick={() => handleZoom('in')}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900/40 text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer"
            title="Zoom In"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
          <button 
            onClick={() => handleZoom('out')}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900/40 text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer"
            title="Zoom Out"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          <button 
            onClick={() => handleZoom('reset')}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900/40 text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer"
            title="Reset Map"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>

      </div>

      {/* Seating Map SVG Wrapper */}
      <div className="relative overflow-auto border border-zinc-900 bg-zinc-950/60 rounded-3xl p-6 flex justify-center min-h-[350px] scrollbar-thin">
        
        <motion.div 
          style={{ transform: `scale(${zoomScale})`, transformOrigin: 'center top' }}
          className="transition-transform duration-200 ease-out w-full max-w-[800px] min-w-[500px]"
        >
          {/* Visual Stage Banner */}
          <div className="w-full flex flex-col items-center mb-12">
            <div className="w-2/3 h-3 rounded-full bg-gradient-to-r from-indigo-500 via-purple-500 to-indigo-500 shadow-[0_0_20px_rgba(99,102,241,0.6)]" />
            <span className="text-[10px] uppercase font-bold tracking-widest text-zinc-500 mt-2">Stage Front</span>
          </div>

          {/* SVG Map Layout */}
          <svg viewBox="0 0 800 480" className="w-full h-auto">
            {/* Draw curve path guidelines for sections */}
            <path d="M 160 160 Q 400 320 640 160" fill="none" stroke="rgba(255, 255, 255, 0.02)" strokeWidth="4" />
            <path d="M 100 240 Q 400 440 700 240" fill="none" stroke="rgba(255, 255, 255, 0.02)" strokeWidth="4" />

            {/* Render Seats */}
            {filteredSeats.map(seat => {
              const { x, y } = getSeatCoords(seat);
              const isSelected = items.some(i => i.seatId === seat.seat_id);
              
              // Color settings based on category/status
              let fillColor = 'fill-zinc-800'; // Default booked
              let strokeColor = 'stroke-zinc-900';
              let cursorStyle = 'cursor-not-allowed';

              if (isSelected) {
                fillColor = 'fill-indigo-500';
                strokeColor = 'stroke-white/40';
                cursorStyle = 'cursor-pointer';
              } else if (seat.status === 'available') {
                cursorStyle = 'cursor-pointer';
                if (seat.category === 'vip') {
                  fillColor = 'fill-amber-500/80';
                  strokeColor = 'stroke-amber-400/30';
                } else if (seat.category === 'premium') {
                  fillColor = 'fill-blue-500/80';
                  strokeColor = 'stroke-blue-400/30';
                } else {
                  fillColor = 'fill-emerald-500/80';
                  strokeColor = 'stroke-emerald-400/30';
                }
              } else if (seat.status === 'locked') {
                fillColor = 'fill-zinc-600';
                strokeColor = 'stroke-zinc-700';
                if (seat.lockedBy === user?.id) {
                  cursorStyle = 'cursor-pointer';
                }
              }

              return (
                <g key={seat.seat_id} className="group">
                  <circle
                    cx={x}
                    cy={y}
                    r={isSelected ? 10 : 8}
                    className={`${fillColor} ${strokeColor} ${cursorStyle} transition-all duration-300 stroke-2 hover:r-12 hover:stroke-white/60`}
                    onClick={() => handleSeatClick(seat)}
                  />
                  {/* Tooltip on hover */}
                  <title>
                    {`Section: ${seat.section} | Row: ${seat.row_num} | Seat: ${seat.seat_num} (${seat.category.toUpperCase()}) - ${formatCurrency(seat.price)} [${seat.status.toUpperCase()}]`}
                  </title>
                </g>
              );
            })}
          </svg>
        </motion.div>
      </div>

      {/* Legend Block */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 p-4 rounded-2xl bg-zinc-900/30 border border-zinc-900 text-xs">
        <div className="flex items-center space-x-2 text-zinc-400">
          <span className="h-3.5 w-3.5 rounded-full bg-amber-500/80 border border-amber-400/30" />
          <span>VIP ({formatCurrency(seats.find(s => s.category === 'vip')?.price || 0)})</span>
        </div>
        <div className="flex items-center space-x-2 text-zinc-400">
          <span className="h-3.5 w-3.5 rounded-full bg-blue-500/80 border border-blue-400/30" />
          <span>Premium ({formatCurrency(seats.find(s => s.category === 'premium')?.price || 0)})</span>
        </div>
        <div className="flex items-center space-x-2 text-zinc-400">
          <span className="h-3.5 w-3.5 rounded-full bg-emerald-500/80 border border-emerald-400/30" />
          <span>Standard ({formatCurrency(seats.find(s => s.category === 'standard')?.price || 0)})</span>
        </div>
        <div className="flex items-center space-x-2 text-zinc-400">
          <span className="h-3.5 w-3.5 rounded-full bg-indigo-500 border border-white/40" />
          <span>Selected</span>
        </div>
        <div className="flex items-center space-x-2 text-zinc-400 col-span-2 md:col-span-1">
          <span className="h-3.5 w-3.5 rounded-full bg-zinc-800" />
          <span>Booked / Locked</span>
        </div>
      </div>

      {/* Selected Seats summary & Cart Trigger */}
      {items.length > 0 && (
        <div className="p-5 rounded-2xl bg-gradient-to-r from-indigo-500/10 via-purple-500/5 to-transparent border border-indigo-500/20 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-400 flex items-center gap-1">
              <Info className="h-3.5 w-3.5" />
              <span>Selected Seats ({items.length})</span>
            </span>
            <p className="text-sm font-semibold text-zinc-200">
              {items.map(item => `${item.section} Row ${item.rowNum}-${item.seatNum}`).join(', ')}
            </p>
          </div>

          <div className="flex items-center space-x-6 w-full md:w-auto justify-between md:justify-end border-t md:border-t-0 border-zinc-900 pt-4 md:pt-0">
            <div>
              <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest">Total Price</span>
              <p className="text-xl font-extrabold text-white">{formatCurrency(items.reduce((sum, i) => sum + i.price, 0))}</p>
            </div>
            
            <Link
              href="/booking/checkout"
              className="inline-flex h-11 items-center justify-center rounded-xl bg-indigo-500 hover:bg-indigo-600 hover:shadow-[0_0_20px_rgba(99,102,241,0.3)] text-white px-6 text-sm font-semibold tracking-wide transition-all"
            >
              Reserve Tickets
            </Link>
          </div>
        </div>
      )}

    </div>
  );
}
