# 1. Architecture

## The big picture

```mermaid
flowchart LR
  subgraph Apps["Four Next.js apps (Vercel)"]
    C[Customer app<br/>miło web + PWA]
    R[Restaurant portal]
    D[Rider app<br/>PWA, phone first]
    A[Admin dashboard]
  end

  subgraph Supa["Supabase (one shared backend)"]
    AUTH[Auth<br/>phone OTP / email]
    DB[(Postgres<br/>+ Row Level Security<br/>+ PostGIS)]
    RT[Realtime<br/>order + rider updates]
    ST[Storage<br/>photos, documents]
    FN[Database functions<br/>place_order, transition_order]
  end

  C & R & D & A --> AUTH
  C & R & D & A -->|reads allowed by RLS| DB
  C & R & D & A -->|server actions only| FN
  FN --> DB
  DB --> RT --> C & R & D & A
  R & D & A --> ST
```

**One backend, four front doors.** Every app talks to the same Supabase project.
Who can see or change what is decided **in the database** (Row Level Security
and database functions), not in the browser. So even if someone edits the
frontend code, they still cannot read another restaurant's orders or mark their
own order as paid.

## Why four separate apps?

| App | Users | Why separate |
|---|---|---|
| `apps/customer` | Anyone | Public, fast, SEO for restaurant pages, must work on slow 3G |
| `apps/restaurant` | Restaurant owners and staff | Different layout (tablet at the counter), different login |
| `apps/rider` | Delivery partners | Phone-only PWA, GPS, big buttons, works with bad signal |
| `apps/admin` | Miło staff | Must never be reachable by normal users; own domain, own auth checks |

Separate apps also mean a bug in the admin app can't break the customer app, and
each can be deployed on its own.

## Repo layout (monorepo)

```
mi-o/
├── apps/
│   ├── customer/        Next.js – miło.co.sz (example)
│   ├── restaurant/      Next.js – partners.…
│   ├── rider/           Next.js PWA – ride.…
│   └── admin/           Next.js – admin.… (IP/2FA protected later)
├── packages/
│   ├── ui/              Design system: shadcn/ui components + Miło theme tokens
│   ├── core/            Shared logic: order state machine, money, zod schemas
│   ├── db/              Supabase client helpers + generated TypeScript types
│   ├── i18n/            en.json, ss.json (siSwati, later)
│   └── config/          brand.ts, tailwind preset, tsconfig, eslint
├── supabase/
│   ├── migrations/      SQL: tables, RLS policies, functions
│   ├── seed.sql         DEMO data only (clearly marked)
│   └── functions/       Edge functions (payment webhooks, later)
└── docs/
```

Tools: **pnpm workspaces + Turborepo** (one install, shared packages, fast builds).

## How a request flows (example: placing an order)

1. Customer taps **Place order** in `apps/customer`.
2. A **Next.js Server Action** runs on the server (never in the browser).
3. It validates the input with a **zod** schema from `packages/core`.
4. It calls the Postgres function `place_order(cart_id, address_id, payment_method)`.
5. That function **re-reads prices from `menu_items`**, recalculates subtotal,
   delivery fee (from `service_areas`) and discounts, and creates the order.
   The browser never sends a price.
6. A trigger writes the first row to `order_status_history`.
7. Supabase Realtime pushes the new order to the restaurant portal.

## Key decisions

| Decision | Choice | Reason |
|---|---|---|
| Money | `integer` cents (SZL) | No rounding bugs with decimals |
| Location | PostGIS `geography(Point)` + polygons for delivery zones | "Is this pin inside Siphofaneni zone?" is one SQL call |
| Business rules | Postgres functions (`security definer`) | Same rules for all four apps, can't be skipped |
| Secrets | Service-role key only in server code / env vars | Never shipped to the browser |
| Slow internet | Server components, small images (next/image, WebP), PWA caching | Rural data is slow and expensive |
| Themes | CSS variables (Dark + Glow) | One component set, two looks |
| Branding | `packages/config/brand.ts` | Name not final yet |

## Ready for later (not built in v1)

- **Groceries / shopping / parcels**: `restaurants.business_type` already allows `grocery`, `shop`.
- **Ride-hailing**: tables `ride_requests`, `trips`, `vehicles`, `driver_locations` are planned in the schema doc, not created yet.
- **Business map with reviews** (phase 2): uses the same `restaurants` + `reviews` tables. Only verified businesses and only customers with a completed order can review.
- **Mobile money**: `payments` table already has `provider` and `provider_reference`.
