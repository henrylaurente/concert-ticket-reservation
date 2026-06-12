-- Seed Data for Concert Ticket Reservation System

-- 1. Insert Artists
insert into public.artists (id, name, bio, genre, image_url, social_links) values
('a1111111-1111-1111-1111-111111111111', 'The Midnight Echo', 'An indie synthwave band bringing 80s nostalgia with modern electronic beats and neon-lit vocals.', 'Synthwave', 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800&auto=format&fit=crop&q=80', '{"spotify": "https://spotify.com", "instagram": "https://instagram.com"}'),
('a2222222-2222-2222-2222-222222222222', 'Aria & The Wave', 'Grammy-award winning cinematic pop artist known for ethereal vocals, orchestral backings, and breathtaking live visual acts.', 'Cinematic Pop', 'https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?w=800&auto=format&fit=crop&q=80', '{"youtube": "https://youtube.com", "twitter": "https://twitter.com"}'),
('a3333333-3333-3333-3333-333333333333', 'DJ Hyperion', 'Pioneering EDM producer and DJ performing legendary immersive laser shows and high-bpm cyber beats.', 'EDM', 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=800&auto=format&fit=crop&q=80', '{"soundcloud": "https://soundcloud.com", "spotify": "https://spotify.com"}');

-- 2. Insert Venues
insert into public.venues (id, name, address, city, state, capacity, layout_config) values
('v1111111-1111-1111-1111-111111111111', 'Vercel Pavilion', '100 Vercel Way', 'San Francisco', 'CA', 120, '{"sections": [{"name": "VIP", "rows": ["A", "B"], "seatsPerRow": 10}, {"name": "Premium", "rows": ["C", "D", "E"], "seatsPerRow": 12}, {"name": "Standard", "rows": ["F", "G", "H", "I", "J"], "seatsPerRow": 12}]}'),
('v2222222-2222-2222-2222-222222222222', 'Stripe Coliseum', '500 Stripe Blvd', 'New York', 'NY', 80, '{"sections": [{"name": "VIP", "rows": ["A"], "seatsPerRow": 8}, {"name": "Premium", "rows": ["B", "C"], "seatsPerRow": 12}, {"name": "Standard", "rows": ["D", "E", "F", "G"], "seatsPerRow": 12}]}');

-- 3. Insert Seats using generate_series (Vercel Pavilion)
-- VIP Seats: rows A-B (seats 1-10)
insert into public.seats (venue_id, section, row_num, seat_num, category)
select 
  'v1111111-1111-1111-1111-111111111111'::uuid,
  'VIP',
  r,
  s,
  'vip'::public.seat_category
from 
  unnest(array['A', 'B']) r,
  generate_series(1, 10) s;

-- Premium Seats: rows C-E (seats 1-12)
insert into public.seats (venue_id, section, row_num, seat_num, category)
select 
  'v1111111-1111-1111-1111-111111111111'::uuid,
  'Premium',
  r,
  s,
  'premium'::public.seat_category
from 
  unnest(array['C', 'D', 'E']) r,
  generate_series(1, 12) s;

-- Standard Seats: rows F-J (seats 1-12)
insert into public.seats (venue_id, section, row_num, seat_num, category)
select 
  'v1111111-1111-1111-1111-111111111111'::uuid,
  'Standard',
  r,
  s,
  'standard'::public.seat_category
from 
  unnest(array['F', 'G', 'H', 'I', 'J']) r,
  generate_series(1, 12) s;


-- 4. Insert Seats for Stripe Coliseum
-- VIP Seats: row A (seats 1-8)
insert into public.seats (venue_id, section, row_num, seat_num, category)
select 
  'v2222222-2222-2222-2222-222222222222'::uuid,
  'VIP',
  'A',
  s,
  'vip'::public.seat_category
from 
  generate_series(1, 8) s;

-- Premium Seats: rows B-C (seats 1-12)
insert into public.seats (venue_id, section, row_num, seat_num, category)
select 
  'v2222222-2222-2222-2222-222222222222'::uuid,
  'Premium',
  r,
  s,
  'premium'::public.seat_category
from 
  unnest(array['B', 'C']) r,
  generate_series(1, 12) s;

-- Standard Seats: rows D-G (seats 1-12)
insert into public.seats (venue_id, section, row_num, seat_num, category)
select 
  'v2222222-2222-2222-2222-222222222222'::uuid,
  'Standard',
  r,
  s,
  'standard'::public.seat_category
from 
  unnest(array['D', 'E', 'F', 'G']) r,
  generate_series(1, 12) s;


-- 5. Insert Concerts
-- Scheduled dates: 1 month out, 2 months out, 3 months out
insert into public.concerts (id, title, description, date, artist_id, venue_id, status, banner_url, category, price_tiers) values
('c1111111-1111-1111-1111-111111111111', 'Neon Lights Tour 2026', 'Step into the neon grid as The Midnight Echo performs their smash hit album live, featuring guest instrumentalists and full laser setup.', now() + interval '30 days', 'a1111111-1111-1111-1111-111111111111', 'v1111111-1111-1111-1111-111111111111', 'published'::public.concert_status, 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=1200&auto=format&fit=crop&q=80', 'Synthwave', '{"vip": 149.00, "premium": 89.00, "standard": 45.00}'),
('c2222222-2222-2222-2222-222222222222', 'Symphonic Skies', 'Experience high-production pop fusion as Aria & The Wave joins the Royal Philharmonic Orchestra under the stars.', now() + interval '45 days', 'a2222222-2222-2222-2222-222222222222', 'v1111111-1111-1111-1111-111111111111', 'published'::public.concert_status, 'https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?w=1200&auto=format&fit=crop&q=80', 'Pop', '{"vip": 199.00, "premium": 119.00, "standard": 59.00}'),
('c3333333-3333-3333-3333-333333333333', 'Digital Eclipse', 'The biggest cybernetic rave of the year. Pulsating synths, earth-shaking bass drops, and state of the art holographic stage tech.', now() + interval '15 days', 'a3333333-3333-3333-3333-333333333333', 'v2222222-2222-2222-2222-222222222222', 'published'::public.concert_status, 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=1200&auto=format&fit=crop&q=80', 'EDM', '{"vip": 129.00, "premium": 79.00, "standard": 39.00}');
