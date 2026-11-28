-- =====================================================================
-- 007 · Demo data flag, contact messages, lead spam fields, demo listings
-- Demo listings are flagged is_demo = true, carry no phone numbers, and are
-- hidden at launch with HIDE_DEMO_LISTINGS=true.
-- =====================================================================

alter table public.listings add column is_demo boolean not null default false;
create index listings_demo_idx on public.listings (is_demo) where is_demo;

alter table public.leads add column ip_hash text;
create index leads_ip_recent_idx on public.leads (ip_hash, created_at desc);

create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text,
  subject text,
  message text not null,
  ip_hash text,
  status text not null default 'new' check (status in ('new', 'replied', 'closed', 'spam')),
  created_at timestamptz not null default now()
);
alter table public.contact_messages enable row level security;
create policy "contact_messages: staff read" on public.contact_messages
  for select to authenticated using (public.is_staff());
revoke insert, update, delete on public.contact_messages from anon, authenticated;

-- Demo seller account (cannot sign in: no password, not confirmed)
insert into auth.users (id, instance_id, aud, role, email, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
values ('00000000-0000-4000-8000-00000000d3e0', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
        'demo-seller@example.invalid', '{"provider":"email","providers":["email"]}', '{"full_name":"Demo Seller"}', now(), now())
on conflict (id) do nothing;

insert into public.listings (
  seller_id, make_id, model_id, trim, title, slug, condition, body_type, fuel, transmission, regional_spec,
  price_aed, year, mileage_km, location_id, cylinders, engine_litres, exterior_colour, description,
  contact_name, contact_phone, contact_whatsapp, status, published_at, expires_at, is_featured, is_demo,
  accident_free, service_history
)
select '00000000-0000-4000-8000-00000000d3e0', mk.id, md.id, v.trim, '', 'x', v.cond::public.listing_condition,
       v.body::public.body_type, v.fuel::public.fuel_type, v.trans::public.transmission_type, v.spec::public.regional_spec,
       v.price, v.year, v.km, loc.id, v.cyl, v.eng, v.colour, v.descr,
       'Demo Seller', null, null, 'published',
       now() - make_interval(days => v.age), now() + make_interval(days => 60 - v.age), v.featured, true,
       true, true
from (values
  ('toyota', 'land-cruiser', 'VXR', 'used', 'suv', 'petrol', 'automatic', 'gcc', 245000, 2022, 28000, 'dubai', 6, 3.5, 'White', 'Single owner, full agency service history. Twin-turbo V6, sunroof, cooled seats. Accident-free, under warranty.', 1, true),
  ('toyota', 'land-cruiser-prado', 'TXL', 'used', 'suv', 'petrol', 'automatic', 'gcc', 118000, 2020, 61000, 'abu-dhabi', 6, 4.0, 'Silver', 'Well kept Prado with agency service, new tyres, 7 seats.', 3, true),
  ('toyota', 'camry', 'SE', 'used', 'sedan', 'petrol', 'automatic', 'gcc', 68000, 2021, 54000, 'sharjah', 4, 2.5, 'Grey', 'Economical daily driver, regularly serviced, two keys.', 5, true),
  ('toyota', 'corolla', 'XLI', 'used', 'sedan', 'petrol', 'automatic', 'gcc', 39500, 2019, 92000, 'ajman', 4, 1.6, 'White', 'Clean Corolla, no accidents, ready to register.', 7, true),
  ('toyota', 'hilux', 'GLX', 'used', 'pickup', 'diesel', 'manual', 'gcc', 72000, 2021, 88000, 'dubai', 4, 2.8, 'White', 'Double cab 4x4, used for light work only, serviced every 10,000 km.', 9, true),
  ('nissan', 'patrol', 'LE Platinum', 'used', 'suv', 'petrol', 'automatic', 'gcc', 265000, 2021, 45000, 'dubai', 8, 5.6, 'Black', 'Patrol Platinum V8, full option, agency warranty until 2026.', 11, true),
  ('nissan', 'patrol', 'SE', 'new', 'suv', 'petrol', 'automatic', 'gcc', 239000, 2026, 0, 'abu-dhabi', 6, 3.5, 'Pearl White', 'Brand new, zero km, dealer warranty and service package.', 13, true),
  ('nissan', 'sunny', 'SV', 'used', 'sedan', 'petrol', 'automatic', 'gcc', 29000, 2020, 77000, 'sharjah', 4, 1.6, 'Blue', 'Low running costs, fresh service, very clean interior.', 15, true),
  ('nissan', 'x-trail', 'SL', 'used', 'suv', 'petrol', 'automatic', 'gcc', 64000, 2021, 58000, 'ras-al-khaimah', 4, 2.5, 'Red', 'AWD family SUV, 360 camera, panoramic roof.', 17, false),
  ('lexus', 'lx', '600 Signature', 'used', 'suv', 'petrol', 'automatic', 'gcc', 489000, 2023, 19000, 'dubai', 6, 3.5, 'Black', 'Lexus LX 600 under agency warranty and service contract.', 19, false),
  ('lexus', 'es', '350', 'used', 'sedan', 'petrol', 'automatic', 'gcc', 115000, 2021, 40000, 'abu-dhabi', 6, 3.5, 'White', 'Comfortable and reliable, Mark Levinson audio, full service history.', 21, false),
  ('mercedes-benz', 'g-class', 'G 63 AMG', 'used', 'suv', 'petrol', 'automatic', 'gcc', 699000, 2022, 22000, 'dubai', 8, 4.0, 'Matte Grey', 'G 63 with night package, carbon trim, warranty and service contract.', 23, false),
  ('mercedes-benz', 's-class', 'S 500', 'used', 'sedan', 'petrol', 'automatic', 'gcc', 389000, 2022, 31000, 'dubai', 6, 3.0, 'Obsidian Black', 'Executive rear package, Burmester sound, agency maintained.', 25, false),
  ('mercedes-benz', 'c-class', 'C 200', 'used', 'sedan', 'petrol', 'automatic', 'european', 125000, 2022, 36000, 'sharjah', 4, 1.5, 'White', 'Import with UAE registration, AMG line, digital cockpit.', 27, false),
  ('bmw', 'x5', 'xDrive40i M Sport', 'used', 'suv', 'petrol', 'automatic', 'gcc', 235000, 2022, 39000, 'abu-dhabi', 6, 3.0, 'Blue', 'M Sport package, panoramic roof, warranty until 2027.', 29, false),
  ('bmw', '5-series', '530i', 'used', 'sedan', 'petrol', 'automatic', 'gcc', 139000, 2021, 52000, 'dubai', 4, 2.0, 'Grey', 'Well maintained 530i, M Sport kit, head-up display.', 31, false),
  ('porsche', 'cayenne', 'Coupe', 'used', 'suv', 'petrol', 'automatic', 'gcc', 315000, 2021, 41000, 'dubai', 6, 3.0, 'White', 'Sport Chrono, 21-inch wheels, Porsche Approved warranty.', 33, false),
  ('porsche', '911', 'Carrera S', 'used', 'sports', 'petrol', 'automatic', 'gcc', 459000, 2021, 18000, 'dubai', 6, 3.0, 'Guards Red', 'Low mileage 911 Carrera S, sports exhaust, full PPF.', 35, false),
  ('land-rover', 'range-rover', 'Autobiography', 'used', 'suv', 'petrol', 'automatic', 'gcc', 549000, 2023, 21000, 'dubai', 8, 4.4, 'Carpathian Grey', 'Latest shape Range Rover, fully loaded, under warranty.', 37, false),
  ('land-rover', 'defender', '110 SE', 'used', 'suv', 'petrol', 'automatic', 'gcc', 289000, 2022, 34000, 'abu-dhabi', 6, 3.0, 'Gondwana Stone', 'Explorer pack, air suspension, agency service.', 39, false),
  ('ford', 'mustang', 'GT', 'used', 'sports', 'petrol', 'automatic', 'american', 98000, 2019, 63000, 'sharjah', 8, 5.0, 'Yellow', 'American spec, clean title, performance exhaust.', 41, false),
  ('chevrolet', 'tahoe', 'LT', 'used', 'suv', 'petrol', 'automatic', 'gcc', 159000, 2021, 72000, 'al-ain', 8, 5.3, 'Black', 'Spacious 8 seater, rear entertainment, agency serviced.', 43, false),
  ('tesla', 'model-3', 'Long Range', 'used', 'sedan', 'electric', 'automatic', 'gcc', 125000, 2022, 39000, 'dubai', 0, null, 'White', 'Dual motor AWD, autopilot, battery warranty until 2030.', 45, false),
  ('tesla', 'model-y', 'Performance', 'used', 'suv', 'electric', 'automatic', 'gcc', 169000, 2023, 22000, 'abu-dhabi', 0, null, 'Midnight Silver', 'Performance trim, 21-inch wheels, free supercharging transfer not included.', 47, false),
  ('hyundai', 'tucson', 'GL', 'used', 'suv', 'petrol', 'automatic', 'gcc', 57000, 2022, 47000, 'ajman', 4, 2.0, 'Grey', 'Family SUV in great condition, Apple CarPlay, rear camera.', 49, false),
  ('kia', 'sportage', 'EX', 'new', 'suv', 'petrol', 'automatic', 'gcc', 112000, 2026, 0, 'dubai', 4, 2.0, 'White', 'Brand new Sportage with 5-year dealer warranty.', 51, false),
  ('mg', 'zs', 'Lux', 'used', 'crossover', 'petrol', 'automatic', 'gcc', 42000, 2022, 38000, 'sharjah', 4, 1.5, 'Red', 'Affordable crossover, sunroof, still under warranty.', 53, false),
  ('byd', 'atto-3', 'Extended Range', 'new', 'crossover', 'electric', 'automatic', 'chinese', 149900, 2026, 0, 'dubai', 0, null, 'Blue', 'Zero km, home charger included from the dealer.', 55, false),
  ('lamborghini', 'urus', 'S', 'used', 'suv', 'petrol', 'automatic', 'gcc', 1050000, 2023, 9000, 'dubai', 8, 4.0, 'Arancio Orange', 'Urus S with full carbon pack and B&O audio, dealer warranty.', 57, false),
  ('rolls-royce', 'cullinan', 'Black Badge', 'used', 'suv', 'petrol', 'automatic', 'gcc', 1490000, 2022, 16000, 'dubai', 12, 6.75, 'Black', 'Starlight headliner, bespoke interior, full service history.', 59, false),
  ('honda', 'civic', 'LX', 'used', 'sedan', 'petrol', 'automatic', 'gcc', 44500, 2020, 81000, 'umm-al-quwain', 4, 1.6, 'Silver', 'Reliable Civic, recent service, new battery.', 61, false),
  ('mitsubishi', 'pajero', 'GLS', 'used', 'suv', 'petrol', 'automatic', 'gcc', 48000, 2019, 110000, 'fujairah', 6, 3.5, 'White', 'Tough 4x4, 7 seats, ready for desert trips.', 63, false)
) as v(make, model, trim, cond, body, fuel, trans, spec, price, year, km, loc, cyl, eng, colour, descr, age, featured)
join public.vehicle_makes mk on mk.slug = v.make
join public.vehicle_models md on md.make_id = mk.id and md.slug = v.model
join public.locations loc on loc.slug = v.loc;
