import { supabase } from './supabase-client';
import * as mockDb from './mock-data';
import { Concert, Artist, Venue, SeatStatusInfo, Booking, AdminStats, Ticket, Seat } from '../types';

// Check if live mode is enabled (both environment variables exist and client is initialized)
export const isLiveMode = !!supabase;

export async function getConcerts(): Promise<Concert[]> {
  if (isLiveMode && supabase) {
    const { data, error } = await supabase
      .from('concerts')
      .select('*, artist:artists(*), venue:venues(*)')
      .eq('status', 'published');
    if (error) {
      console.error('Supabase getConcerts error, falling back to mock:', error);
      return mockDb.getMockConcerts();
    }
    return data as Concert[];
  }
  return mockDb.getMockConcerts();
}

export async function getConcertById(id: string): Promise<Concert | undefined> {
  if (isLiveMode && supabase) {
    const { data, error } = await supabase
      .from('concerts')
      .select('*, artist:artists(*), venue:venues(*)')
      .eq('id', id)
      .single();
    if (error) {
      console.error(`Supabase getConcertById error for id ${id}, falling back to mock:`, error);
      return mockDb.getMockConcertById(id);
    }
    return data as Concert;
  }
  return mockDb.getMockConcertById(id);
}

export async function getArtists(): Promise<Artist[]> {
  if (isLiveMode && supabase) {
    const { data, error } = await supabase.from('artists').select('*');
    if (error) {
      console.error('Supabase getArtists error, falling back to mock:', error);
      return mockDb.getMockArtists();
    }
    return data as Artist[];
  }
  return mockDb.getMockArtists();
}

export async function getVenues(): Promise<Venue[]> {
  if (isLiveMode && supabase) {
    const { data, error } = await supabase.from('venues').select('*');
    if (error) {
      console.error('Supabase getVenues error, falling back to mock:', error);
      return mockDb.getMockVenues();
    }
    return data as Venue[];
  }
  return mockDb.getMockVenues();
}

export async function getSeatStatuses(concertId: string): Promise<SeatStatusInfo[]> {
  if (isLiveMode && supabase) {
    // In live mode, we fetch seats, tickets, bookings for the concert to calculate availability
    const { data: seats, error: seatsErr } = await supabase
      .from('seats')
      .select('*')
      .eq('venue_id', (await getConcertById(concertId))?.venue_id);

    const { data: bookings, error: bookingsErr } = await supabase
      .from('bookings')
      .select('*, tickets(*)')
      .eq('concert_id', concertId);

    if (seatsErr || bookingsErr || !seats) {
      console.error('Supabase getSeatStatuses error, falling back to mock:', seatsErr || bookingsErr);
      return mockDb.getMockSeatStatuses(concertId);
    }

    const concert = await getConcertById(concertId);
    if (!concert) return [];

    const currentTime = new Date().getTime();
    
    // Confirmed and active seat IDs
    const confirmedSeatIds = new Set<string>();
    const lockedSeatIds: Record<string, string> = {}; // seat_id -> user_id

    bookings.forEach(b => {
      if (b.status === 'confirmed') {
        b.tickets?.forEach((t: Ticket) => confirmedSeatIds.add(t.seat_id));
      } else if (b.status === 'pending' && new Date(b.expires_at).getTime() > currentTime) {
        b.tickets?.forEach((t: Ticket) => {
          lockedSeatIds[t.seat_id] = b.user_id;
        });
      }
    });

    return seats.map((s: Seat) => {
      let status: 'available' | 'locked' | 'booked' = 'available';
      let lockedBy: string | undefined;

      if (confirmedSeatIds.has(s.id)) {
        status = 'booked';
      } else if (lockedSeatIds[s.id]) {
        status = 'locked';
        lockedBy = lockedSeatIds[s.id];
      }

      let price = concert.price_tiers.standard;
      if (s.category === 'vip') price = concert.price_tiers.vip;
      else if (s.category === 'premium') price = concert.price_tiers.premium;

      return {
        seat_id: s.id,
        section: s.section,
        row_num: s.row_num,
        seat_num: s.seat_num,
        category: s.category,
        price,
        status,
        lockedBy
      };
    });
  }
  return mockDb.getMockSeatStatuses(concertId);
}

export async function lockSeats(userId: string, concertId: string, seatIds: string[]): Promise<Booking> {
  if (isLiveMode && supabase) {
    // 1. Calculate price
    const concert = await getConcertById(concertId);
    if (!concert) throw new Error('Concert not found');
    
    const { data: seatsData } = await supabase
      .from('seats')
      .select('*')
      .in('id', seatIds);

    if (!seatsData) throw new Error('Seats not found');

    let total = 0;
    seatsData.forEach(s => {
      let price = concert.price_tiers.standard;
      if (s.category === 'vip') price = concert.price_tiers.vip;
      else if (s.category === 'premium') price = concert.price_tiers.premium;
      total += price;
    });

    // 2. Create pending booking
    const { data: booking, error: bErr } = await supabase
      .from('bookings')
      .insert({
        user_id: userId,
        concert_id: concertId,
        status: 'pending',
        total_price: total,
        expires_at: new Date(new Date().getTime() + 10 * 60 * 1000).toISOString() // 10 minutes lock
      })
      .select()
      .single();

    if (bErr || !booking) {
      console.error('Supabase lockSeats booking insertion failed:', bErr);
      throw new Error('Seat hold creation failed.');
    }

    // 3. Create ticket hold shells
    const ticketsToInsert = seatsData.map(s => {
      let price = concert.price_tiers.standard;
      if (s.category === 'vip') price = concert.price_tiers.vip;
      else if (s.category === 'premium') price = concert.price_tiers.premium;
      
      return {
        booking_id: booking.id,
        seat_id: s.id,
        price,
        qr_code: `ticket-${booking.id}-${s.id}`,
        status: 'valid'
      };
    });

    const { error: tErr } = await supabase.from('tickets').insert(ticketsToInsert);
    if (tErr) {
      console.error('Supabase ticket insertion failed:', tErr);
      // Clean up booking
      await supabase.from('bookings').delete().eq('id', booking.id);
      throw new Error('Seat hold creation failed.');
    }

    return booking as Booking;
  }
  return mockDb.lockMockSeats(userId, concertId, seatIds);
}

export async function confirmBooking(bookingId: string, paymentMethod: string): Promise<Booking> {
  if (isLiveMode && supabase) {
    const { data, error } = await supabase
      .from('bookings')
      .update({ status: 'confirmed' })
      .eq('id', bookingId)
      .select()
      .single();

    if (error) {
      console.error('Supabase confirmBooking error:', error);
      throw new Error('Failed to confirm booking payment.');
    }

    // Insert payment record
    await supabase.from('payments').insert({
      booking_id: bookingId,
      amount: data.total_price,
      status: 'completed',
      payment_method: paymentMethod,
      transaction_id: `tx-${Math.random().toString(36).substr(2, 9)}`
    });

    return data as Booking;
  }
  return mockDb.confirmMockBooking(bookingId, paymentMethod);
}

export async function getAdminStats(): Promise<AdminStats> {
  if (isLiveMode && supabase) {
    // Build admin stats in live mode
    const { data: bookings } = await supabase.from('bookings').select('*').eq('status', 'confirmed');
    const { data: tickets } = await supabase.from('tickets').select('*');
    const { data: concerts } = await supabase.from('concerts').select('*, venue:venues(*)');
    
    const totalRevenue = bookings?.reduce((sum, b) => sum + Number(b.total_price), 0) || 0;
    const totalTicketsSold = tickets?.length || 0;
    const totalCapacity = concerts?.reduce((sum, c) => sum + (c.venue?.capacity || 0), 0) || 0;
    const occupancyRate = totalCapacity > 0 ? Math.round((totalTicketsSold / totalCapacity) * 100) : 0;

    // Build simplified charts datasets
    const dateMap: Record<string, number> = {};
    bookings?.forEach(b => {
      const dateStr = new Date(b.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      dateMap[dateStr] = (dateMap[dateStr] || 0) + Number(b.total_price);
    });
    const revenueByDate = Object.entries(dateMap).map(([date, revenue]) => ({ date, revenue }));

    const categoryMap: Record<string, number> = {};
    bookings?.forEach(b => {
      const concert = concerts?.find(c => c.id === b.concert_id);
      if (concert) {
        categoryMap[concert.category] = (categoryMap[concert.category] || 0) + Number(b.total_price);
      }
    });
    const salesByCategory = Object.entries(categoryMap).map(([name, value]) => ({ name, value }));

    const recentBookingsMapped = bookings
      ?.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .slice(0, 5)
      .map(b => {
        const concert = concerts?.find(c => c.id === b.concert_id);
        return {
          id: b.id,
          customerName: 'Customer',
          concertTitle: concert?.title || 'Event',
          amount: Number(b.total_price),
          status: b.status,
          date: new Date(b.created_at).toLocaleDateString()
        };
      }) || [];

    return {
      totalRevenue,
      totalTicketsSold,
      occupancyRate,
      totalConcerts: concerts?.length || 0,
      revenueByDate,
      salesByCategory,
      recentBookings: recentBookingsMapped,
      activityLogs: []
    };
  }
  return mockDb.getMockAdminStats();
}

export async function saveConcert(concertData: Partial<Concert>): Promise<void> {
  if (isLiveMode && supabase) {
    if (concertData.id) {
      await supabase.from('concerts').update(concertData).eq('id', concertData.id);
    } else {
      await supabase.from('concerts').insert(concertData);
    }
    return;
  }
  return mockDb.saveMockConcert(concertData);
}

export async function deleteConcert(concertId: string): Promise<void> {
  if (isLiveMode && supabase) {
    await supabase.from('concerts').delete().eq('id', concertId);
    return;
  }
  return mockDb.deleteMockConcert(concertId);
}
