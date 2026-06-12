'use client';

import React, { useState, useEffect, use } from 'react';
import { getMockBookings, getMockConcertById, getMockTickets, getSeatsForVenue } from '../../../../lib/mock-data';
import { Booking, Concert, Ticket as TicketType, Seat } from '../../../../types';
import { formatCurrency, formatDate } from '../../../../lib/utils';
import { CheckCircle2, Ticket, Printer, Download, MapPin, Calendar, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { QRCodeSVG } from 'qrcode.react';
import confetti from 'canvas-confetti';
import GlassCard from '../../../../components/common/glass-card';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function ConfirmationPage({ params }: PageProps) {
  const { id } = use(params);
  const [booking, setBooking] = useState<Booking | null>(null);
  const [concert, setConcert] = useState<Concert | null>(null);
  const [tickets, setTickets] = useState<TicketType[]>([]);
  const [seats, setSeats] = useState<Seat[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 1. Run celebration confetti!
    confetti({
      particleCount: 120,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#6366f1', '#a855f7', '#10b981']
    });

    // 2. Load Booking Details
    const bookings = getMockBookings();
    const activeBooking = bookings.find(b => b.id === id);

    if (activeBooking) {
      setBooking(activeBooking);
      const cData = getMockConcertById(activeBooking.concert_id);
      if (cData) {
        setConcert(cData);
        setSeats(getSeatsForVenue(cData.venue_id));
      }

      // Filter tickets for this booking
      const allTickets = getMockTickets();
      const bookingTickets = allTickets.filter(t => t.booking_id === id);
      setTickets(bookingTickets);
    }
    setLoading(false);
  }, [id]);

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="flex-grow min-h-screen bg-zinc-950 flex flex-col items-center justify-center space-y-4">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent" />
        <span className="text-xs text-zinc-500 font-semibold tracking-wider uppercase">Fulfilling Tickets...</span>
      </div>
    );
  }

  if (!booking || !concert) {
    return (
      <div className="flex-grow min-h-screen bg-zinc-950 flex flex-col items-center justify-center space-y-4 text-center px-4">
        <h3 className="text-xl font-bold text-white">Booking Record Not Found</h3>
        <p className="text-sm text-zinc-500">The requested reservation details are not available.</p>
        <Link href="/concerts" className="text-sm text-indigo-400 hover:text-indigo-300 font-medium">Back to Concerts</Link>
      </div>
    );
  }

  return (
    <div className="flex-grow min-h-screen bg-zinc-950 py-12 print:bg-white print:text-black print:py-0">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 space-y-8 print:max-w-none print:px-0">
        
        {/* Confetti Banner (Screen only) */}
        <div className="flex flex-col items-center text-center space-y-3 print:hidden">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
            <CheckCircle2 className="h-10 w-10 animate-bounce" />
          </div>
          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white bg-gradient-to-r from-zinc-100 via-zinc-200 to-zinc-400 bg-clip-text">
              Order Confirmed!
            </h1>
            <p className="text-sm text-zinc-400">Your seat reservations are secured. Order ID: <span className="font-mono text-zinc-300 font-semibold">{booking.id}</span></p>
          </div>
        </div>

        {/* Action Controls (Screen only) */}
        <div className="flex justify-end space-x-3 print:hidden">
          <button 
            onClick={handlePrint}
            className="inline-flex h-10 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900/40 text-zinc-300 hover:text-white px-4 text-xs font-semibold gap-1.5 transition-colors cursor-pointer"
          >
            <Printer className="h-4 w-4" />
            <span>Print Tickets</span>
          </button>
          <Link 
            href="/dashboard"
            className="inline-flex h-10 items-center justify-center rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white px-5 text-xs font-semibold gap-1.5 transition-colors"
          >
            <span>Go to Dashboard</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Printable Tickets Container */}
        <div className="space-y-6 print:space-y-10">
          {tickets.map((ticket, index) => {
            const seat = seats.find(s => s.id === ticket.seat_id);
            return (
              <div 
                key={ticket.id} 
                className="relative overflow-hidden rounded-3xl border border-zinc-800/80 bg-zinc-900/30 p-6 flex flex-col md:flex-row items-center justify-between gap-6 print:border-2 print:border-black print:bg-white print:text-black print:rounded-none print:break-inside-avoid print:p-8"
              >
                {/* Decorative Ticket Notch Circles (Screen only) */}
                <div className="hidden md:block absolute top-1/2 -left-3 -translate-y-1/2 w-6 h-6 rounded-full bg-zinc-950 border-r border-zinc-800/80 print:hidden" />
                <div className="hidden md:block absolute top-1/2 -right-3 -translate-y-1/2 w-6 h-6 rounded-full bg-zinc-950 border-l border-zinc-800/80 print:hidden" />

                {/* Ticket Details */}
                <div className="space-y-4 flex-grow w-full md:w-auto text-center md:text-left">
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-400 print:text-zinc-500">Admit One</span>
                    <h3 className="text-xl font-bold tracking-tight text-white print:text-black truncate">{concert.title}</h3>
                    <p className="text-xs text-zinc-400 print:text-zinc-600 font-semibold">{concert.artist?.name}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-xs text-zinc-400 print:text-zinc-600">
                    <div className="flex items-center space-x-2 justify-center md:justify-start">
                      <Calendar className="h-4 w-4 text-zinc-500 print:text-zinc-700" />
                      <span>{formatDate(concert.date)}</span>
                    </div>
                    <div className="flex items-center space-x-2 justify-center md:justify-start">
                      <MapPin className="h-4 w-4 text-zinc-500 print:text-zinc-700" />
                      <span className="truncate">{concert.venue?.name}</span>
                    </div>
                  </div>

                  {/* Seat Grid Coordinates */}
                  {seat && (
                    <div className="grid grid-cols-3 gap-2 border-t border-dashed border-zinc-800/80 pt-4 text-center print:border-black">
                      <div className="p-2 bg-zinc-900/60 rounded-xl border border-zinc-800/60 print:bg-zinc-100 print:border-zinc-300">
                        <span className="block text-[9px] uppercase font-bold text-zinc-500">Section</span>
                        <span className="text-sm font-extrabold text-white print:text-black">{seat.section}</span>
                      </div>
                      <div className="p-2 bg-zinc-900/60 rounded-xl border border-zinc-800/60 print:bg-zinc-100 print:border-zinc-300">
                        <span className="block text-[9px] uppercase font-bold text-zinc-500">Row</span>
                        <span className="text-sm font-extrabold text-white print:text-black">{seat.row_num}</span>
                      </div>
                      <div className="p-2 bg-zinc-900/60 rounded-xl border border-zinc-800/60 print:bg-zinc-100 print:border-zinc-300">
                        <span className="block text-[9px] uppercase font-bold text-zinc-500">Seat</span>
                        <span className="text-sm font-extrabold text-white print:text-black">{seat.seat_num}</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Vertical Separator Dashed Line (Screen only) */}
                <div className="hidden md:block w-px h-28 border-l border-dashed border-zinc-800/80 print:hidden" />

                {/* QR Code and Meta */}
                <div className="flex flex-col items-center justify-center space-y-3 shrink-0">
                  <div className="p-3 bg-white rounded-2xl border border-zinc-200 shadow-inner">
                    <QRCodeSVG 
                      value={ticket.qr_code} 
                      size={110} 
                      level="H" 
                      includeMargin={false}
                    />
                  </div>
                  <div className="text-center">
                    <span className="block text-[9px] font-mono text-zinc-500">TICKET KEY</span>
                    <span className="text-[10px] font-mono font-bold text-zinc-300 print:text-black">{ticket.id.slice(0, 13)}</span>
                  </div>
                </div>

              </div>
            );
          })}
        </div>

      </div>
    </div>
  );
}
