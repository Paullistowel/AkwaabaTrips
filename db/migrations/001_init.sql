-- Akwaaba Trips: core schema (PostgreSQL)

create table regions (
  slug text primary key,
  name text not null unique,
  capital text not null,
  blurb text not null default '',
  image_src text, image_alt text, image_credit text,
  sort int not null default 0
);

create table destinations (
  slug text primary key,
  name text not null,
  region_slug text not null references regions(slug),
  descriptor text not null default '',
  intro text not null default '',
  highlights text[] not null default '{}',
  image_src text, image_alt text, image_credit text,
  featured boolean not null default false,
  sort int not null default 0
);
create index on destinations(region_slug);

create table airports (
  slug text primary key,
  code text unique,
  city text not null,
  name text not null,
  region_slug text not null references regions(slug),
  destination_slug text references destinations(slug) on delete set null,
  description text not null default '',
  service_status text not null default 'confirm' check (service_status in ('scheduled','confirm','unavailable')),
  status_note text not null default '',
  enquiries_enabled boolean not null default true,
  image_src text, image_alt text, image_credit text,
  sort int not null default 0
);

create table flight_routes (
  id serial primary key,
  from_airport text not null references airports(slug) on delete cascade,
  to_airport text not null references airports(slug) on delete cascade,
  service_status text not null default 'confirm' check (service_status in ('scheduled','confirm','unavailable')),
  airlines text not null default '',
  note text not null default '',
  popular boolean not null default false,
  active boolean not null default true,
  sort int not null default 0,
  unique (from_airport, to_airport),
  check (from_airport <> to_airport)
);

create table properties (
  id serial primary key,
  slug text not null unique,
  category text not null check (category in ('hotel','apartment')),
  kind text not null check (kind in ('hotel','guest_house','apartment','airbnb','villa','holiday_home')),
  name text not null,
  region_slug text not null references regions(slug),
  destination_slug text references destinations(slug) on delete set null,
  area text not null default '',
  address text not null default '',
  description text not null default '',
  hotel_class text not null default '',
  price_per_night numeric(12,2) check (price_per_night > 0),
  max_guests int check (max_guests > 0),
  bedrooms int check (bedrooms >= 0),
  bathrooms int check (bathrooms >= 0),
  distance_knust_km numeric(5,1) check (distance_knust_km >= 0),
  check_in text not null default '',
  check_out text not null default '',
  house_rules text not null default '',
  security_info text not null default '',
  restaurant_info text not null default '',
  pool_info text not null default '',
  collections text[] not null default '{}',
  availability_status text not null default 'on_request' check (availability_status in ('available','on_request','unavailable')),
  listing_status text not null default 'draft' check (listing_status in ('draft','pending','approved','archived')),
  source_note text not null default '',
  is_sample boolean not null default false,
  featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on properties(category, listing_status);
create index on properties(region_slug);
create index on properties(destination_slug);

create table property_photos (
  id serial primary key,
  property_id int not null references properties(id) on delete cascade,
  src text not null,
  alt text not null default '',
  credit text not null default '',
  sort int not null default 0
);
create index on property_photos(property_id, sort);

create table amenities (
  slug text primary key,
  label text not null,
  sort int not null default 0
);

create table property_amenities (
  property_id int not null references properties(id) on delete cascade,
  amenity_slug text not null references amenities(slug) on delete cascade,
  primary key (property_id, amenity_slug)
);

create table hotel_rooms (
  id serial primary key,
  property_id int not null references properties(id) on delete cascade,
  name text not null,
  description text not null default '',
  price_per_night numeric(12,2) check (price_per_night > 0),
  max_guests int not null default 2 check (max_guests > 0),
  active boolean not null default true
);
create index on hotel_rooms(property_id);

create table users (
  id serial primary key,
  email text not null unique,
  name text not null,
  password_hash text not null,
  role text not null default 'staff' check (role in ('admin','staff')),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table sessions (
  token_hash text primary key,
  user_id int not null references users(id) on delete cascade,
  expires_at timestamptz not null
);

create table customers (
  id serial primary key,
  email text not null unique,
  name text not null,
  phone text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table vehicles (
  id serial primary key,
  name text not null unique,
  description text not null default '',
  capacity int not null check (capacity > 0),
  luggage int not null default 0 check (luggage >= 0),
  image_src text, image_alt text, image_credit text,
  active boolean not null default true,
  sort int not null default 0
);

create table transfer_rates (
  id serial primary key,
  vehicle_id int not null references vehicles(id) on delete cascade,
  airport_slug text not null references airports(slug) on delete cascade,
  area text not null,
  price numeric(12,2) not null check (price > 0),
  active boolean not null default true,
  unique (vehicle_id, airport_slug, area)
);

-- Central booking record; service-specific facts live in the three child tables.
create table bookings (
  id serial primary key,
  reference text not null unique,
  service text not null check (service in ('flights','hotels','apartments','transfers','packages','general')),
  customer_id int not null references customers(id),
  -- Contact details as given for this booking (the customer row holds the latest).
  contact_name text not null,
  contact_phone text not null,
  contact_preference text not null check (contact_preference in ('email','phone','whatsapp')),
  title text not null,
  start_date date,
  end_date date,
  guests int,
  estimate numeric(12,2),
  amount numeric(12,2) check (amount >= 0),
  budget text not null default '',
  message text not null default '',
  status text not null default 'pending'
    check (status in ('pending','under_review','awaiting_payment','confirmed','completed','cancelled')),
  consent_at timestamptz not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on bookings(status, created_at desc);
create index on bookings(service, created_at desc);
create index on bookings(customer_id);

create table flight_enquiries (
  booking_id int primary key references bookings(id) on delete cascade,
  from_airport text not null references airports(slug),
  to_airport text not null references airports(slug),
  trip text not null check (trip in ('return','oneway')),
  depart date not null,
  return_date date,
  adults int not null, children int not null, infants int not null,
  preferred_airline text not null default '',
  airline text not null default '',
  flight_details text not null default ''
);

create table stay_reservations (
  booking_id int primary key references bookings(id) on delete cascade,
  property_id int references properties(id) on delete set null,
  room_id int references hotel_rooms(id) on delete set null,
  destination text not null default '',
  check_in date not null,
  check_out date not null,
  adults int not null, children int not null, rooms int not null default 1,
  stay_purpose text not null default '',
  check (check_out > check_in)
);
create index on stay_reservations(property_id);

create table transfer_requests (
  booking_id int primary key references bookings(id) on delete cascade,
  transfer_type text not null,
  airport_slug text not null references airports(slug),
  pickup text not null, dropoff text not null,
  date date not null, time text not null,
  passengers int not null, luggage int not null,
  vehicle_id int references vehicles(id) on delete set null,
  instructions text not null default '',
  driver_name text not null default '',
  driver_phone text not null default '',
  vehicle_plate text not null default ''
);

create table booking_events (
  id serial primary key,
  booking_id int not null references bookings(id) on delete cascade,
  user_id int references users(id) on delete set null,
  status text,
  note text not null default '',
  created_at timestamptz not null default now()
);
create index on booking_events(booking_id, created_at);

-- Nights a property cannot be booked. end_date is exclusive (the check-out day).
create table availability_blocks (
  id serial primary key,
  property_id int not null references properties(id) on delete cascade,
  booking_id int unique references bookings(id) on delete cascade,
  start_date date not null,
  end_date date not null,
  reason text not null default '',
  check (end_date > start_date)
);
create index on availability_blocks(property_id, start_date);

create table reviews (
  id serial primary key,
  property_id int references properties(id) on delete cascade, -- null: agency testimonial
  author text not null,
  rating int not null check (rating between 1 and 5),
  body text not null default '',
  source text not null default '',
  verified boolean not null default false,
  created_at timestamptz not null default now()
);
create index on reviews(property_id);

create table media (
  id text primary key,
  bytes bytea not null,
  width int not null, height int not null,
  created_at timestamptz not null default now()
);

create table settings (
  key text primary key,
  value text not null
);
insert into settings values ('flight_enquiries', 'on');
