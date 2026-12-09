# 2. Database (proposal)

Postgres on Supabase. This is a **proposal to review** before it becomes real
migrations in `supabase/migrations/`.

Conventions:
- Every table has `id uuid primary key default gen_random_uuid()`, `created_at`, `updated_at`.
- Money is `integer` in **cents of SZL** (`4500` = E 45.00).
- Locations are `geography(Point, 4326)` (PostGIS).
- Status fields use Postgres `enum` types so typos are impossible.
- `is_demo boolean default false` on restaurants, menu items, stories and promotions,
  so prototype data can never be mixed up with real data.

## Relationships

```mermaid
erDiagram
  users ||--o| customer_profiles : has
  users ||--o{ restaurant_staff : "works at"
  restaurants ||--o{ restaurant_staff : employs
  users ||--o| delivery_partners : "is a"
  users ||--o{ customer_addresses : saves

  restaurants }o--o{ restaurant_categories : "tagged with"
  restaurants ||--o{ menu_categories : has
  menu_categories ||--o{ menu_items : contains
  menu_items ||--o{ menu_item_options : "has options"
  restaurants }o--|| service_areas : "located in"

  users ||--o{ carts : owns
  carts ||--o{ cart_items : holds
  cart_items }o--|| menu_items : refers

  users ||--o{ orders : places
  restaurants ||--o{ orders : receives
  orders ||--o{ order_items : contains
  orders ||--o{ order_status_history : logs
  orders ||--o| deliveries : "delivered by"
  delivery_partners ||--o{ deliveries : does
  orders ||--o{ payments : "paid with"
  payments ||--o{ refunds : "refunded by"
  orders ||--o| reviews : "reviewed in"

  promotions }o--o| restaurants : "for"
  stories }o--o| restaurants : "about"
  users ||--o{ notifications : gets
```

## Roles

```sql
create type app_role as enum ('customer', 'restaurant_staff', 'rider', 'admin');
create type staff_role as enum ('owner', 'manager', 'staff');
create type admin_role as enum ('super_admin', 'operations', 'support', 'finance');
```

A person can have more than one role (a restaurant owner can also order food).
Roles are stored in tables, **not** in anything the user can edit:

## Tables

### People

```sql
-- Mirrors auth.users (Supabase Auth). Created by a trigger on sign-up.
users (
  id uuid pk references auth.users,
  phone text unique,               -- +268…
  email text unique,
  full_name text,
  preferred_language text default 'en',   -- 'en' | 'ss'
  is_admin boolean default false,         -- only changeable by super_admin function
  admin_role admin_role,
  is_blocked boolean default false
)

customer_profiles (
  user_id uuid pk references users,
  date_of_birth date,              -- optional, only for seniors offer check
  student_verified_until date,     -- student offer, verified by admin
  marketing_opt_in boolean default false
)

customer_addresses (
  id, user_id references users,
  label text,                      -- 'Home', 'Work', 'Gogo's house'
  location geography(Point) not null,     -- the map pin is required
  street text,                     -- optional!
  area text,                       -- 'Siphofaneni', 'Big Bend'
  landmark text,                   -- 'blue gate next to the clinic'
  instructions text,
  service_area_id references service_areas,
  is_default boolean
)
```

### Restaurants and menus

```sql
create type business_type as enum ('restaurant', 'grocery', 'shop');   -- only restaurant used in v1
create type verification_status as enum ('draft', 'submitted', 'approved', 'rejected', 'suspended');

restaurants (
  id, name, slug unique,
  business_type business_type default 'restaurant',
  description text,
  logo_path text, cover_path text,        -- Supabase Storage paths
  phone text,
  location geography(Point) not null,
  address_text text, landmark text,
  service_area_id references service_areas,
  verification_status verification_status default 'draft',
  business_registration_no text,          -- checked by admin
  commission_bps integer,                 -- 1500 = 15.00 %, set by admin only
  is_open_override boolean,               -- manual "closed today"
  prep_time_minutes_min int, prep_time_minutes_max int,   -- set by the restaurant, never invented
  is_demo boolean default false
)

restaurant_opening_hours (
  restaurant_id, weekday smallint, opens time, closes time
)

restaurant_staff (
  restaurant_id references restaurants,
  user_id references users,
  role staff_role,
  primary key (restaurant_id, user_id)
)

restaurant_categories (id, slug, name, image_path, sort_order)   -- 'pizza', 'chicken-rice', 'braai'…
restaurant_category_links (restaurant_id, category_id)

menu_categories (id, restaurant_id, name, sort_order)            -- 'Pizzas', 'Sides'
menu_items (
  id, restaurant_id, menu_category_id,
  name, description, image_path,
  price_cents integer not null check (price_cents >= 0),
  is_available boolean default true,
  is_demo boolean default false
)

-- Portion sizes, sauces, extras, add-ons all use the same structure:
menu_option_groups (
  id, menu_item_id, name,              -- 'Size', 'Sauce', 'Extras'
  min_select int default 0, max_select int default 1   -- 'choose 1', 'choose up to 3'
)
menu_item_options (
  id, group_id references menu_option_groups,
  name,                                -- 'Large', 'Peri-peri', 'Extra cheese'
  price_delta_cents integer default 0,
  is_available boolean default true
)
```

### Cart and orders

```sql
carts (id, user_id, restaurant_id, updated_at)          -- one open cart per restaurant
cart_items (
  id, cart_id, menu_item_id, quantity int check (quantity between 1 and 50),
  selected_option_ids uuid[],
  special_instructions text
)

create type order_status as enum ('pending','confirmed','preparing','ready_for_pickup',
  'assigned','picked_up','on_the_way','delivered','cancelled','refunded');

orders (
  id, order_number text unique,        -- short, human: 'MI-4F7K2'
  customer_id, restaurant_id,
  status order_status default 'pending',
  -- snapshot of the address at order time (address can change later):
  delivery_location geography(Point), delivery_address_text text,
  delivery_landmark text, delivery_instructions text, customer_phone text,
  -- all calculated by the server:
  subtotal_cents int, delivery_fee_cents int, discount_cents int, total_cents int,
  commission_cents int, restaurant_payout_cents int,
  promotion_id references promotions,
  payment_method text,                 -- 'cash' in v1
  estimated_ready_at timestamptz, estimated_delivery_at timestamptz,
  cancelled_reason text
)

order_items (
  id, order_id, menu_item_id,
  name_snapshot text, unit_price_cents int,   -- price at the time of ordering
  quantity int, options_snapshot jsonb, special_instructions text,
  line_total_cents int
)

order_status_history (
  id, order_id, from_status order_status, to_status order_status,
  changed_by uuid references users, changed_by_role app_role,
  note text, created_at timestamptz default now()
)
```

### Delivery

```sql
create type rider_status as enum ('applied','documents_submitted','approved','rejected','suspended');
create type delivery_status as enum ('offered','accepted','at_restaurant','picked_up','delivered','failed');

delivery_partners (
  user_id pk references users,
  status rider_status default 'applied',
  vehicle_type text,                  -- 'motorbike' | 'bicycle' | 'car' | 'on_foot'
  vehicle_plate text,
  id_document_path text,              -- PRIVATE storage bucket
  is_available boolean default false,
  last_location geography(Point), last_location_at timestamptz,
  service_area_id references service_areas
)

deliveries (
  id, order_id unique, rider_id references delivery_partners,
  status delivery_status,
  fee_cents int, rider_earning_cents int,
  accepted_at, picked_up_at, delivered_at timestamptz,
  cash_collected_cents int             -- for cash orders
)

rider_payouts (id, rider_id, period_start, period_end, amount_cents, status, reference)
```

### Money

```sql
create type payment_status as enum ('pending','awaiting_cash','paid','failed','refunded','partially_refunded');

payments (
  id, order_id,
  method text,                         -- 'cash' | 'mobile_money' | 'card'
  provider text,                       -- null for cash; e.g. 'mtn_momo' later
  provider_reference text,             -- from the provider, verified on the server
  amount_cents int, status payment_status,
  confirmed_at timestamptz
)  -- no card numbers, ever

refunds (id, payment_id, amount_cents, reason, status, approved_by, provider_reference)
```

### Growth: offers, status stories, jobs, reviews

```sql
create type audience as enum ('everyone','family','students','seniors','new_customers');

promotions (
  id, restaurant_id null,              -- null = platform-wide
  title, description, audience audience,
  discount_type text,                  -- 'percent' | 'fixed' | 'free_delivery'
  discount_value int, min_order_cents int,
  code text unique, starts_at, ends_at, max_uses int,
  is_active boolean, is_demo boolean
)

-- The round "status" bubbles on the home page (like Rossmann app)
create type story_type as enum ('promo','job','news','new_restaurant');
stories (
  id, type story_type, audience audience,
  title, body, image_path, ring_color text,
  cta_label text, cta_url text,
  restaurant_id null, promotion_id null, job_post_id null,
  service_area_id null,                -- show only in Siphofaneni, for example
  starts_at, ends_at, sort_order, is_demo
)
story_views (story_id, user_id, viewed_at)   -- grey ring after viewing

job_posts (
  id, posted_by_restaurant_id null,    -- null = job at Miło
  title, description, area, how_to_apply, starts_at, ends_at, is_active
)

reviews (
  id, order_id unique references orders,   -- only real, completed orders can be reviewed
  customer_id, restaurant_id,
  rating smallint check (rating between 1 and 5),
  comment text, is_hidden boolean default false
)

favourite_restaurants (user_id, restaurant_id)
saved_meals (user_id, menu_item_id)
notifications (id, user_id, type, title, body, data jsonb, read_at)
```

### Places and settings

```sql
service_areas (
  id, name,                            -- 'Siphofaneni'
  boundary geography(Polygon),
  is_active boolean,
  base_delivery_fee_cents int, per_km_fee_cents int,   -- set by admin, never invented
  min_order_cents int
)

platform_settings (key text pk, value jsonb, updated_by, updated_at)
audit_logs (id, actor_id, action, table_name, record_id, before jsonb, after jsonb, created_at)
```

## Indexes (the important ones)

```sql
create index on restaurants using gist (location);
create index on service_areas using gist (boundary);
create index on restaurants (service_area_id, verification_status);
create index on menu_items (restaurant_id, is_available);
create index on orders (customer_id, created_at desc);
create index on orders (restaurant_id, status, created_at desc);
create index on deliveries (rider_id, status);
create index on order_status_history (order_id, created_at);
create index on stories (service_area_id, starts_at, ends_at);
create index on delivery_partners using gist (last_location) where is_available;
```

## Planned for ride-hailing (not created in v1)

`vehicles`, `ride_requests`, `trips`, `driver_locations`. They reuse `users`,
`delivery_partners` (as drivers), `payments` and `service_areas`.
