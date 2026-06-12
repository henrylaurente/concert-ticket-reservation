// TypeScript Interfaces for Concert Ticket Reservation System

export type UserRole = 'customer' | 'admin';
export type ConcertStatus = 'draft' | 'published' | 'cancelled' | 'completed';
export type BookingStatus = 'pending' | 'confirmed' | 'cancelled' | 'expired';
export type SeatCategory = 'vip' | 'premium' | 'standard';
export type TicketStatus = 'valid' | 'used' | 'refunded';

export interface Profile {
  id: string;
  full_name: string;
  avatar_url?: string;
  role: UserRole;
  created_at: string;
}

export interface Artist {
  id: string;
  name: string;
  bio: string;
  genre: string;
  image_url: string;
  social_links: {
    spotify?: string;
    instagram?: string;
    youtube?: string;
    twitter?: string;
    soundcloud?: string;
  };
  created_at: string;
}

export interface VenueSection {
  name: string;
  rows: string[];
  seatsPerRow: number;
}

export interface VenueLayout {
  sections: VenueSection[];
}

export interface Venue {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  capacity: number;
  layout_config: VenueLayout;
  created_at: string;
}

export interface ConcertPriceTiers {
  vip: number;
  premium: number;
  standard: number;
}

export interface Concert {
  id: string;
  title: string;
  description: string;
  date: string;
  artist_id: string;
  venue_id: string;
  status: ConcertStatus;
  banner_url: string;
  category: string;
  price_tiers: ConcertPriceTiers;
  created_at: string;
  // Expanded relation properties
  artist?: Artist;
  venue?: Venue;
}

export interface Seat {
  id: string;
  venue_id: string;
  section: string;
  row_num: string;
  seat_num: number;
  category: SeatCategory;
}

export interface SeatStatusInfo {
  seat_id: string;
  section: string;
  row_num: string;
  seat_num: number;
  category: SeatCategory;
  price: number;
  status: 'available' | 'locked' | 'booked' | 'selected';
  lockedBy?: string; // session ID or user ID
}

export interface Booking {
  id: string;
  user_id: string;
  concert_id: string;
  status: BookingStatus;
  total_price: number;
  expires_at: string;
  created_at: string;
  // Relations
  concert?: Concert;
  tickets?: Ticket[];
}

export interface Ticket {
  id: string;
  booking_id: string;
  seat_id: string;
  price: number;
  qr_code: string;
  status: TicketStatus;
  created_at: string;
  // Relations
  seat?: Seat;
  booking?: Booking;
}

export interface Payment {
  id: string;
  booking_id: string;
  amount: number;
  status: 'pending' | 'completed' | 'failed' | 'refunded';
  payment_method: string;
  transaction_id: string;
  created_at: string;
}

// Activity Log for analytics
export interface ActivityLog {
  id: string;
  user_name: string;
  user_email: string;
  action: string;
  details: string;
  created_at: string;
}

// Analytics and Dashboard Stats
export interface AdminStats {
  totalRevenue: number;
  totalTicketsSold: number;
  occupancyRate: number;
  totalConcerts: number;
  revenueByDate: { date: string; revenue: number }[];
  salesByCategory: { name: string; value: number }[];
  recentBookings: {
    id: string;
    customerName: string;
    concertTitle: string;
    amount: number;
    status: BookingStatus;
    date: string;
  }[];
  activityLogs: ActivityLog[];
}
