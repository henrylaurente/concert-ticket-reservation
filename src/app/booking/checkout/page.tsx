'use client';

import React, { useState, useEffect } from 'react';
import { useCart } from '../../../context/cart-context';
import { useAuth } from '../../../context/auth-context';
import { getConcertById, lockSeats, confirmBooking } from '../../../lib/db-adapter';
import { Concert } from '../../../types';
import { formatCurrency, formatDate } from '../../../lib/utils';
import { Ticket, CreditCard, Shield, Clock, AlertTriangle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import GlassCard from '../../../components/common/glass-card';

export default function CheckoutPage() {
  const { user } = useAuth();
  const { concertId, items, bookingId, setBookingId, clearCart, totalPrice } = useCart();
  const [concert, setConcert] = useState<Concert | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [timeLeft, setTimeLeft] = useState(600); // 10 minutes in seconds
  const router = useRouter();

  // Form states
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');

  // Lock seats and fetch concert details
  useEffect(() => {
    if (items.length === 0 || !concertId) {
      setLoading(false);
      return;
    }

    async function initializeCheckout() {
      try {
        const cData = await getConcertById(concertId!);
        if (cData) setConcert(cData);

        // Prepopulate auth info
        if (user) {
          setEmail('guest@example.com');
          setFullName(user.full_name);
        }

        // Lock seats in database if bookingId is not already created
        if (!bookingId) {
          const seatIds = items.map(i => i.seatId);
          const activeUser = user?.id || 'guest-user';
          const newBooking = await lockSeats(activeUser, concertId!, seatIds);
          setBookingId(newBooking.id);
        }
      } catch (err) {
        console.error('Failed to initialize checkout hold:', err);
      } finally {
        setLoading(false);
      }
    }

    initializeCheckout();
  }, [concertId, items, user, bookingId, setBookingId]);

  // Expiry countdown timer
  useEffect(() => {
    if (timeLeft <= 0) {
      alert('Hold expired! Your seats have been released.');
      clearCart();
      router.push('/concerts');
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, clearCart, router]);

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingId) return;

    setIsSubmitting(true);
    try {
      // Confirm booking
      await confirmBooking(bookingId, 'Stripe Checkout Sim');
      
      // Save cart state before clearing to use on confirmation page
      sessionStorage.setItem('last_booking_id', bookingId);
      
      // Trigger confetti celebration on confirmation
      clearCart();
      router.push(`/booking/confirmation/${bookingId}`);
    } catch (err) {
      console.error('Checkout failed:', err);
      alert('Payment authorization failed. Please try again.');
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex-grow min-h-screen bg-zinc-950 flex flex-col items-center justify-center space-y-4">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent" />
        <span className="text-xs text-zinc-500 font-semibold tracking-wider uppercase">Securing Seat Hold...</span>
      </div>
    );
  }

  if (items.length === 0 || !concert) {
    return (
      <div className="flex-grow min-h-screen bg-zinc-950 flex flex-col items-center justify-center space-y-4 text-center px-4">
        <div className="h-12 w-12 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-500">
          <Ticket className="h-6 w-6" />
        </div>
        <h3 className="text-xl font-bold text-white">Your Cart is Empty</h3>
        <p className="text-sm text-zinc-500 max-w-xs">Please choose seats on a concert detail page before checkout.</p>
        <button 
          onClick={() => router.push('/concerts')}
          className="h-10 px-5 rounded-lg bg-indigo-500 text-white font-semibold text-xs tracking-wider uppercase hover:bg-indigo-600 transition-colors cursor-pointer"
        >
          Browse Concerts
        </button>
      </div>
    );
  }

  const serviceFee = 4.50 * items.length;
  const grandTotal = totalPrice + serviceFee;

  return (
    <div className="flex-grow min-h-screen bg-zinc-950 py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Side: Payment Form */}
        <div className="lg:col-span-7 space-y-6">
          <div className="space-y-1">
            <h1 className="text-2xl font-bold tracking-tight text-white">Review & Pay</h1>
            <p className="text-xs text-zinc-400">Secure checkout powered by simulated payment gate.</p>
          </div>

          {/* Seat Hold Warning Banner */}
          <div className="flex items-center justify-between p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs">
            <div className="flex items-center space-x-2">
              <Clock className="h-4 w-4 shrink-0" />
              <span>We are holding your seats. Please complete payment.</span>
            </div>
            <span className="font-mono font-bold">{formatTimer(timeLeft)}</span>
          </div>

          <GlassCard className="bg-zinc-950/40 border-zinc-900">
            <form onSubmit={handleCheckout} className="space-y-5">
              
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">Contact Info</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] uppercase font-bold text-zinc-400">Full Name</label>
                    <input 
                      type="text" 
                      required
                      placeholder="Jane Doe"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full h-10 px-3 rounded-lg border border-zinc-800 bg-zinc-900/40 text-xs focus:outline-none focus:border-indigo-500/50 text-white placeholder-zinc-600"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] uppercase font-bold text-zinc-400">Email Address</label>
                    <input 
                      type="email" 
                      required
                      placeholder="jane@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full h-10 px-3 rounded-lg border border-zinc-800 bg-zinc-900/40 text-xs focus:outline-none focus:border-indigo-500/50 text-white placeholder-zinc-600"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-3 pt-4 border-t border-zinc-900">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                  <CreditCard className="h-4 w-4 text-indigo-400" />
                  <span>Payment Details</span>
                </h3>

                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <label className="text-[10px] uppercase font-bold text-zinc-400">Card Number</label>
                    <input 
                      type="text" 
                      required
                      placeholder="4000 1234 5678 9010"
                      maxLength={19}
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      className="w-full h-10 px-3 rounded-lg border border-zinc-800 bg-zinc-900/40 text-xs focus:outline-none focus:border-indigo-500/50 text-white placeholder-zinc-600"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] uppercase font-bold text-zinc-400">Expiration Date</label>
                      <input 
                        type="text" 
                        required
                        placeholder="MM/YY"
                        maxLength={5}
                        value={expiry}
                        onChange={(e) => setExpiry(e.target.value)}
                        className="w-full h-10 px-3 rounded-lg border border-zinc-800 bg-zinc-900/40 text-xs focus:outline-none focus:border-indigo-500/50 text-white placeholder-zinc-600"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] uppercase font-bold text-zinc-400">CVC</label>
                      <input 
                        type="password" 
                        required
                        placeholder="•••"
                        maxLength={3}
                        value={cvc}
                        onChange={(e) => setCvc(e.target.value)}
                        className="w-full h-10 px-3 rounded-lg border border-zinc-800 bg-zinc-900/40 text-xs focus:outline-none focus:border-indigo-500/50 text-white placeholder-zinc-600"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-6 border-t border-zinc-900">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full h-11 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white text-xs font-semibold uppercase tracking-wider hover:shadow-[0_0_25px_rgba(99,102,241,0.35)] transition-all flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-55"
                >
                  {isSubmitting ? (
                    <>
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                      <span>Authorizing...</span>
                    </>
                  ) : (
                    <span>Pay {formatCurrency(grandTotal)}</span>
                  )}
                </button>
              </div>

            </form>
          </GlassCard>
        </div>

        {/* Right Side: Order Summary */}
        <div className="lg:col-span-5 space-y-6">
          <h2 className="text-lg font-bold text-white uppercase tracking-wider">Order Summary</h2>

          {/* Concert Preview */}
          <GlassCard className="bg-zinc-950/40 border-zinc-900 space-y-4">
            <div className="flex gap-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img 
                src={concert.banner_url} 
                alt="" 
                className="h-16 w-20 object-cover rounded-xl border border-zinc-800 shrink-0"
              />
              <div className="space-y-1 overflow-hidden">
                <h3 className="text-sm font-bold text-white truncate">{concert.title}</h3>
                <p className="text-xs text-zinc-400 truncate">{concert.venue?.name}</p>
                <p className="text-[10px] text-zinc-500 truncate">{formatDate(concert.date)}</p>
              </div>
            </div>

            {/* List of seats */}
            <div className="border-t border-zinc-900/80 pt-4 space-y-2.5">
              {items.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between text-xs text-zinc-400">
                  <span>{item.section} Section — Row {item.rowNum}, Seat {item.seatNum}</span>
                  <span className="font-semibold text-white">{formatCurrency(item.price)}</span>
                </div>
              ))}
            </div>

            {/* Price Calculations */}
            <div className="border-t border-zinc-900/80 pt-4 space-y-2 text-xs">
              <div className="flex items-center justify-between text-zinc-400">
                <span>Subtotal</span>
                <span>{formatCurrency(totalPrice)}</span>
              </div>
              <div className="flex items-center justify-between text-zinc-400">
                <span>Service Fee ({items.length} x $4.50)</span>
                <span>{formatCurrency(serviceFee)}</span>
              </div>
              <div className="flex items-center justify-between text-sm font-bold text-white pt-2 border-t border-zinc-900/60">
                <span>Total Amount</span>
                <span className="text-indigo-400">{formatCurrency(grandTotal)}</span>
              </div>
            </div>
          </GlassCard>

          {/* Security details */}
          <div className="rounded-xl border border-zinc-900 bg-zinc-900/20 p-4 space-y-3 text-xs text-zinc-500">
            <div className="flex items-start space-x-2">
              <Shield className="h-4 w-4 text-indigo-400 shrink-0 mt-0.5" />
              <p>Secure 256-bit SSL encrypted connection. Your actual card details are never saved or sent to any server.</p>
            </div>
            <div className="flex items-start space-x-2">
              <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
              <p>This is a portfolio demonstration checkout. Do not enter actual credit card details.</p>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
