import { Artist, Venue, Concert, Seat, Booking, Ticket, SeatStatusInfo, AdminStats, ActivityLog } from '../types';

// Hardcoded Seed Data
export const MOCK_ARTISTS: Artist[] = [
  {
    id: 'a1111111-1111-1111-1111-111111111111',
    name: 'The Midnight Echo',
    bio: 'An indie synthwave band bringing 80s nostalgia with modern electronic beats, shimmering guitar hooks, and neon-lit vocals.',
    genre: 'Synthwave',
    image_url: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800&auto=format&fit=crop&q=80',
    social_links: { spotify: 'https://spotify.com', instagram: 'https://instagram.com' },
    created_at: new Date().toISOString()
  },
  {
    id: 'a2222222-2222-2222-2222-222222222222',
    name: 'Aria & The Wave',
    bio: 'Grammy-award winning cinematic pop artist known for ethereal vocals, soaring orchestral arrangements, and breathtaking live visual acts.',
    genre: 'Cinematic Pop',
    image_url: 'https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?w=800&auto=format&fit=crop&q=80',
    social_links: { youtube: 'https://youtube.com', twitter: 'https://twitter.com' },
    created_at: new Date().toISOString()
  },
  {
    id: 'a3333333-3333-3333-3333-333333333333',
    name: 'DJ Hyperion',
    bio: 'Pioneering EDM producer and DJ performing legendary immersive laser shows, energetic builds, and high-bpm cybernetic beats.',
    genre: 'EDM',
    image_url: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=800&auto=format&fit=crop&q=80',
    social_links: { soundcloud: 'https://soundcloud.com', spotify: 'https://spotify.com' },
    created_at: new Date().toISOString()
  }
];

export const MOCK_VENUES: Venue[] = [
  {
    id: 'v1111111-1111-1111-1111-111111111111',
    name: 'Vercel Pavilion',
    address: '100 Vercel Way',
    city: 'San Francisco',
    state: 'CA',
    capacity: 120,
    layout_config: {
      sections: [
        { name: 'VIP', rows: ['A', 'B'], seatsPerRow: 10 },
        { name: 'Premium', rows: ['C', 'D', 'E'], seatsPerRow: 12 },
        { name: 'Standard', rows: ['F', 'G', 'H', 'I', 'J'], seatsPerRow: 12 }
      ]
    },
    created_at: new Date().toISOString()
  },
  {
    id: 'v2222222-2222-2222-2222-222222222222',
    name: 'Stripe Coliseum',
    address: '500 Stripe Blvd',
    city: 'New York',
    state: 'NY',
    capacity: 80,
    layout_config: {
      sections: [
        { name: 'VIP', rows: ['A'], seatsPerRow: 8 },
        { name: 'Premium', rows: ['B', 'C'], seatsPerRow: 12 },
        { name: 'Standard', rows: ['D', 'E', 'F', 'G'], seatsPerRow: 12 }
      ]
    },
    created_at: new Date().toISOString()
  }
];

// Helper to generate seats dynamically from venue layouts
export function generateSeatsForVenue(venue: Venue): Seat[] {
  const seats: Seat[] = [];
  venue.layout_config.sections.forEach(sec => {
    let category: 'vip' | 'premium' | 'standard' = 'standard';
    if (sec.name === 'VIP') category = 'vip';
    else if (sec.name === 'Premium') category = 'premium';

    sec.rows.forEach(row => {
      for (let s = 1; s <= sec.seatsPerRow; s++) {
        seats.push({
          id: `${venue.id}-${sec.name}-${row}-${s}`,
          venue_id: venue.id,
          section: sec.name,
          row_num: row,
          seat_num: s,
          category
        });
      }
    });
  });
  return seats;
}

// Global cached seats dictionary
const VENUE_SEATS_CACHE: Record<string, Seat[]> = {};
MOCK_VENUES.forEach(v => {
  VENUE_SEATS_CACHE[v.id] = generateSeatsForVenue(v);
});

export function getSeatsForVenue(venueId: string): Seat[] {
  return VENUE_SEATS_CACHE[venueId] || [];
}

// Generate concerts with dynamic dates relative to current time
const now = new Date();
export const MOCK_CONCERTS: Concert[] = [
  {
    id: 'c1111111-1111-1111-1111-111111111111',
    title: 'Neon Lights Tour 2026',
    description: 'Step into the neon grid as The Midnight Echo performs their smash hit album live, featuring guest synth players and full-stage neon light show.',
    date: new Date(now.getTime() + 20 * 24 * 60 * 60 * 1000).toISOString(), // 20 days out
    artist_id: 'a1111111-1111-1111-1111-111111111111',
    venue_id: 'v1111111-1111-1111-1111-111111111111',
    status: 'published',
    banner_url: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=1200&auto=format&fit=crop&q=80',
    category: 'Synthwave',
    price_tiers: { vip: 149.00, premium: 89.00, standard: 45.00 },
    created_at: new Date().toISOString(),
    artist: MOCK_ARTISTS[0],
    venue: MOCK_VENUES[0]
  },
  {
    id: 'c2222222-2222-2222-2222-222222222222',
    title: 'Symphonic Skies Live',
    description: 'Experience high-production pop fusion as Aria & The Wave joins the San Francisco Philharmonic under the night sky.',
    date: new Date(now.getTime() + 45 * 24 * 60 * 60 * 1000).toISOString(), // 45 days out
    artist_id: 'a2222222-2222-2222-2222-222222222222',
    venue_id: 'v1111111-1111-1111-1111-111111111111',
    status: 'published',
    banner_url: 'https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?w=1200&auto=format&fit=crop&q=80',
    category: 'Pop',
    price_tiers: { vip: 199.00, premium: 119.00, standard: 59.00 },
    created_at: new Date().toISOString(),
    artist: MOCK_ARTISTS[1],
    venue: MOCK_VENUES[0]
  },
  {
    id: 'c3333333-3333-3333-3333-333333333333',
    title: 'Digital Eclipse Rave',
    description: 'The biggest cybernetic rave of the year. Pulsating electronic synths, earth-shaking bass drops, and state of the art holographic visuals.',
    date: new Date(now.getTime() + 10 * 24 * 60 * 60 * 1000).toISOString(), // 10 days out
    artist_id: 'a3333333-3333-3333-3333-333333333333',
    venue_id: 'v2222222-2222-2222-2222-222222222222',
    status: 'published',
    banner_url: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=1200&auto=format&fit=crop&q=80',
    category: 'EDM',
    price_tiers: { vip: 129.00, premium: 79.00, standard: 39.00 },
    created_at: new Date().toISOString(),
    artist: MOCK_ARTISTS[2],
    venue: MOCK_VENUES[1]
  }
];

// Seed initial bookings for charts/analytics dashboard
const MOCK_INITIAL_BOOKINGS: Booking[] = [
  {
    id: 'b-init-1',
    user_id: 'customer-1',
    concert_id: 'c1111111-1111-1111-1111-111111111111',
    status: 'confirmed',
    total_price: 327.00, // VIP (149) * 2 + Premium (89) * 0 + Fee/Tax? or just sum of seats
    expires_at: new Date().toISOString(),
    created_at: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString() // 2 days ago
  },
  {
    id: 'b-init-2',
    user_id: 'customer-2',
    concert_id: 'c2222222-2222-2222-2222-222222222222',
    status: 'confirmed',
    total_price: 178.00,
    expires_at: new Date().toISOString(),
    created_at: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000).toISOString() // 1 day ago
  },
  {
    id: 'b-init-3',
    user_id: 'customer-3',
    concert_id: 'c3333333-3333-3333-3333-333333333333',
    status: 'confirmed',
    total_price: 78.00,
    expires_at: new Date().toISOString(),
    created_at: new Date().toISOString()
  }
];

const MOCK_INITIAL_TICKETS: Ticket[] = [
  {
    id: 't-init-1',
    booking_id: 'b-init-1',
    seat_id: 'v1111111-1111-1111-1111-111111111111-VIP-A-1',
    price: 149.00,
    qr_code: 'ticket-init-1-qr-code',
    status: 'valid',
    created_at: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 't-init-2',
    booking_id: 'b-init-1',
    seat_id: 'v1111111-1111-1111-1111-111111111111-VIP-A-2',
    price: 149.00,
    qr_code: 'ticket-init-2-qr-code',
    status: 'valid',
    created_at: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 't-init-3',
    booking_id: 'b-init-2',
    seat_id: 'v1111111-1111-1111-1111-111111111111-Premium-C-1',
    price: 119.00,
    qr_code: 'ticket-init-3-qr-code',
    status: 'valid',
    created_at: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 't-init-4',
    booking_id: 'b-init-2',
    seat_id: 'v1111111-1111-1111-1111-111111111111-Standard-F-1',
    price: 59.00,
    qr_code: 'ticket-init-4-qr-code',
    status: 'valid',
    created_at: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 't-init-5',
    booking_id: 'b-init-3',
    seat_id: 'v2222222-2222-2222-2222-222222222222-Standard-D-1',
    price: 39.00,
    qr_code: 'ticket-init-5-qr-code',
    status: 'valid',
    created_at: new Date().toISOString()
  },
  {
    id: 't-init-6',
    booking_id: 'b-init-3',
    seat_id: 'v2222222-2222-2222-2222-222222222222-Standard-D-2',
    price: 39.00,
    qr_code: 'ticket-init-6-qr-code',
    status: 'valid',
    created_at: new Date().toISOString()
  }
];

const MOCK_INITIAL_ACTIVITY: ActivityLog[] = [
  {
    id: 'act-1',
    user_name: 'Jane Doe',
    user_email: 'jane@example.com',
    action: 'Ticket Reservation',
    details: 'Reserved 2 VIP seats for Neon Lights Tour 2026',
    created_at: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'act-2',
    user_name: 'John Smith',
    user_email: 'john@example.com',
    action: 'Ticket Reservation',
    details: 'Reserved 1 Premium & 1 Standard seat for Symphonic Skies Live',
    created_at: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'act-3',
    user_name: 'Alice Johnson',
    user_email: 'alice@example.com',
    action: 'Ticket Reservation',
    details: 'Reserved 2 Standard seats for Digital Eclipse Rave',
    created_at: new Date().toISOString()
  }
];

// LOCALSTORAGE KEYS
const KEYS = {
  CONCERTS: 'ticket_reserve_concerts',
  ARTISTS: 'ticket_reserve_artists',
  VENUES: 'ticket_reserve_venues',
  BOOKINGS: 'ticket_reserve_bookings',
  TICKETS: 'ticket_reserve_tickets',
  ACTIVITY: 'ticket_reserve_activity'
};

// Initialize DB in LocalStorage
export function initializeMockDatabase() {
  if (typeof window === 'undefined') return;

  if (!localStorage.getItem(KEYS.CONCERTS)) {
    localStorage.setItem(KEYS.CONCERTS, JSON.stringify(MOCK_CONCERTS));
  }
  if (!localStorage.getItem(KEYS.ARTISTS)) {
    localStorage.setItem(KEYS.ARTISTS, JSON.stringify(MOCK_ARTISTS));
  }
  if (!localStorage.getItem(KEYS.VENUES)) {
    localStorage.setItem(KEYS.VENUES, JSON.stringify(MOCK_VENUES));
  }
  if (!localStorage.getItem(KEYS.BOOKINGS)) {
    localStorage.setItem(KEYS.BOOKINGS, JSON.stringify(MOCK_INITIAL_BOOKINGS));
  }
  if (!localStorage.getItem(KEYS.TICKETS)) {
    localStorage.setItem(KEYS.TICKETS, JSON.stringify(MOCK_INITIAL_TICKETS));
  }
  if (!localStorage.getItem(KEYS.ACTIVITY)) {
    localStorage.setItem(KEYS.ACTIVITY, JSON.stringify(MOCK_INITIAL_ACTIVITY));
  }
}

// MOCK READS
export function getMockConcerts(): Concert[] {
  initializeMockDatabase();
  if (typeof window === 'undefined') return MOCK_CONCERTS;
  const raw = localStorage.getItem(KEYS.CONCERTS);
  const concerts: Concert[] = raw ? JSON.parse(raw) : MOCK_CONCERTS;
  
  // Resolve artist/venue
  const artists = getMockArtists();
  const venues = getMockVenues();
  return concerts.map(c => ({
    ...c,
    artist: artists.find(a => a.id === c.artist_id),
    venue: venues.find(v => v.id === c.venue_id)
  }));
}

export function getMockConcertById(id: string): Concert | undefined {
  return getMockConcerts().find(c => c.id === id);
}

export function getMockArtists(): Artist[] {
  initializeMockDatabase();
  if (typeof window === 'undefined') return MOCK_ARTISTS;
  const raw = localStorage.getItem(KEYS.ARTISTS);
  return raw ? JSON.parse(raw) : MOCK_ARTISTS;
}

export function getMockVenues(): Venue[] {
  initializeMockDatabase();
  if (typeof window === 'undefined') return MOCK_VENUES;
  const raw = localStorage.getItem(KEYS.VENUES);
  return raw ? JSON.parse(raw) : MOCK_VENUES;
}

export function getMockBookings(): Booking[] {
  initializeMockDatabase();
  if (typeof window === 'undefined') return MOCK_INITIAL_BOOKINGS;
  const raw = localStorage.getItem(KEYS.BOOKINGS);
  return raw ? JSON.parse(raw) : MOCK_INITIAL_BOOKINGS;
}

export function getMockTickets(): Ticket[] {
  initializeMockDatabase();
  if (typeof window === 'undefined') return MOCK_INITIAL_TICKETS;
  const raw = localStorage.getItem(KEYS.TICKETS);
  return raw ? JSON.parse(raw) : MOCK_INITIAL_TICKETS;
}

// Get dynamic seat statuses for a concert (checking active tickets and active bookings)
export function getMockSeatStatuses(concertId: string): SeatStatusInfo[] {
  const concert = getMockConcertById(concertId);
  if (!concert) return [];

  const seats = getSeatsForVenue(concert.venue_id);
  const bookings = getMockBookings();
  const tickets = getMockTickets();

  // Find all tickets confirmed for this concert
  const confirmedBookingIds = bookings
    .filter(b => b.concert_id === concertId && b.status === 'confirmed')
    .map(b => b.id);
  
  const confirmedSeatIds = new Set(
    tickets
      .filter(t => confirmedBookingIds.includes(t.booking_id) && t.status === 'valid')
      .map(t => t.seat_id)
  );

  // Find all locked seats (pending bookings that are not expired yet)
  const currentTime = new Date().getTime();
  const lockedSeatIds: Record<string, string> = {}; // seat_id -> user_id

  bookings
    .filter(b => b.concert_id === concertId && b.status === 'pending' && new Date(b.expires_at).getTime() > currentTime)
    .forEach(b => {
      // Find tickets/seats tied to this pending booking
      tickets
        .filter(t => t.booking_id === b.id)
        .forEach(t => {
          lockedSeatIds[t.seat_id] = b.user_id;
        });
    });

  return seats.map(s => {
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

// Lock seats (Create a pending booking)
export function lockMockSeats(userId: string, concertId: string, seatIds: string[]): Booking {
  initializeMockDatabase();
  const bookings = getMockBookings();
  const tickets = getMockTickets();
  const concert = getMockConcertById(concertId);
  if (!concert) throw new Error('Concert not found');

  const allSeats = getSeatsForVenue(concert.venue_id);
  
  // Calculate price
  let total = 0;
  const newTickets: Ticket[] = [];
  const bookingId = `b-${Math.random().toString(36).substr(2, 9)}`;

  seatIds.forEach(sid => {
    const seat = allSeats.find(s => s.id === sid);
    if (!seat) return;

    let price = concert.price_tiers.standard;
    if (seat.category === 'vip') price = concert.price_tiers.vip;
    else if (seat.category === 'premium') price = concert.price_tiers.premium;

    total += price;

    newTickets.push({
      id: `t-${Math.random().toString(36).substr(2, 9)}`,
      booking_id: bookingId,
      seat_id: sid,
      price,
      qr_code: `ticket-${bookingId}-${sid}`,
      status: 'valid',
      created_at: new Date().toISOString()
    });
  });

  const newBooking: Booking = {
    id: bookingId,
    user_id: userId,
    concert_id: concertId,
    status: 'pending',
    total_price: total,
    expires_at: new Date(new Date().getTime() + 10 * 60 * 1000).toISOString(), // 10 mins expiry
    created_at: new Date().toISOString()
  };

  bookings.push(newBooking);
  localStorage.setItem(KEYS.BOOKINGS, JSON.stringify(bookings));

  localStorage.setItem(KEYS.TICKETS, JSON.stringify([...tickets, ...newTickets]));

  // Log activity
  logActivity('System', 'guest@example.com', 'Seat Reservation Hold', `Held ${seatIds.length} seat(s) for ${concert.title}`);

  return newBooking;
}

// Confirm booking and complete payment
export function confirmMockBooking(bookingId: string, _paymentMethod: string): Booking {
  const bookings = getMockBookings();
  const bookingIndex = bookings.findIndex(b => b.id === bookingId);
  if (bookingIndex === -1) throw new Error('Booking not found');

  bookings[bookingIndex].status = 'confirmed';
  localStorage.setItem(KEYS.BOOKINGS, JSON.stringify(bookings));

  // Log activity
  const concert = getMockConcertById(bookings[bookingIndex].concert_id);
  logActivity('Guest User', 'guest@example.com', 'Ticket Purchased', `Completed checkout for ${concert?.title}. Amount: $${bookings[bookingIndex].total_price}. Method: ${_paymentMethod}`);

  return bookings[bookingIndex];
}

// Log activity function
export function logActivity(userName: string, userEmail: string, action: string, details: string) {
  const activities: ActivityLog[] = JSON.parse(localStorage.getItem(KEYS.ACTIVITY) || '[]');
  activities.unshift({
    id: `act-${Math.random().toString(36).substr(2, 9)}`,
    user_name: userName,
    user_email: userEmail,
    action,
    details,
    created_at: new Date().toISOString()
  });
  localStorage.setItem(KEYS.ACTIVITY, JSON.stringify(activities.slice(0, 50))); // Keep last 50 logs
}

// Get Admin stats
export function getMockAdminStats(): AdminStats {
  const bookings = getMockBookings().filter(b => b.status === 'confirmed');
  const tickets = getMockTickets().filter(t => bookings.map(b => b.id).includes(t.booking_id));
  const concerts = getMockConcerts();
  const activities = JSON.parse(localStorage.getItem(KEYS.ACTIVITY) || '[]');

  const totalRevenue = bookings.reduce((sum, b) => sum + Number(b.total_price), 0);
  const totalTicketsSold = tickets.length;
  
  // Total capacity of all venues across all scheduled concerts
  const totalCapacity = concerts.reduce((sum, c) => sum + (c.venue?.capacity || 0), 0);
  const occupancyRate = totalCapacity > 0 ? Math.round((totalTicketsSold / totalCapacity) * 100) : 0;

  // Revenue by Date
  const dateMap: Record<string, number> = {};
  bookings.forEach(b => {
    const dateStr = new Date(b.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    dateMap[dateStr] = (dateMap[dateStr] || 0) + Number(b.total_price);
  });
  const revenueByDate = Object.entries(dateMap).map(([date, revenue]) => ({ date, revenue }));

  // Sales by Category
  const categoryMap: Record<string, number> = {};
  bookings.forEach(b => {
    const concert = concerts.find(c => c.id === b.concert_id);
    if (concert) {
      categoryMap[concert.category] = (categoryMap[concert.category] || 0) + Number(b.total_price);
    }
  });
  const salesByCategory = Object.entries(categoryMap).map(([name, value]) => ({ name, value }));

  // Recent Bookings with details
  const recentBookings = getMockBookings()
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 5)
    .map(b => {
      const concert = concerts.find(c => c.id === b.concert_id);
      return {
        id: b.id,
        customerName: b.user_id === 'admin-1' ? 'Admin Host' : b.user_id === 'customer-1' ? 'Jane Doe' : b.user_id === 'customer-2' ? 'John Smith' : 'Guest User',
        concertTitle: concert?.title || 'Unknown Event',
        amount: Number(b.total_price),
        status: b.status,
        date: new Date(b.created_at).toLocaleDateString()
      };
    });

  return {
    totalRevenue,
    totalTicketsSold,
    occupancyRate,
    totalConcerts: concerts.length,
    revenueByDate,
    salesByCategory,
    recentBookings,
    activityLogs: activities
  };
}

// Add/Update Concert Mock DB
export function saveMockConcert(concertData: Partial<Concert>) {
  initializeMockDatabase();
  const concerts = getMockConcerts();
  
  if (concertData.id) {
    const idx = concerts.findIndex(c => c.id === concertData.id);
    if (idx !== -1) {
      concerts[idx] = { ...concerts[idx], ...concertData } as Concert;
    }
  } else {
    const newId = `c-${Math.random().toString(36).substr(2, 9)}`;
    const newConcert = {
      id: newId,
      ...concertData,
      created_at: new Date().toISOString()
    } as Concert;
    concerts.push(newConcert);
  }
  
  localStorage.setItem(KEYS.CONCERTS, JSON.stringify(concerts));
  logActivity('Admin User', 'admin@ticketry.com', concertData.id ? 'Updated Concert' : 'Created Concert', `${concertData.title}`);
}

// Delete Concert Mock DB
export function deleteMockConcert(concertId: string) {
  initializeMockDatabase();
  const concerts = getMockConcerts();
  const concert = concerts.find(c => c.id === concertId);
  const updated = concerts.filter(c => c.id !== concertId);
  localStorage.setItem(KEYS.CONCERTS, JSON.stringify(updated));
  if (concert) {
    logActivity('Admin User', 'admin@ticketry.com', 'Deleted Concert', `${concert.title}`);
  }
}
