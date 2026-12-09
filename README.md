# Miło

Food delivery for Eswatini, starting in **Siphofaneni**.

Miło connects four groups of people:

| Who | What they get |
|---|---|
| Customers | Find local food, order, pay cash on delivery, track the order |
| Restaurants | Get online orders, manage their menu, see sales |
| Delivery partners (riders) | Get delivery jobs, navigate, see earnings |
| Admins | Run the platform: verify businesses and riders, handle orders, refunds, offers |

> **Status:** planning and design. No production data, no real payments yet.
> Everything shown in the prototype is **demo data**.

## Docs

Read these in order:

1. [Architecture](docs/01-architecture.md): apps, backend, how they talk
2. [Database](docs/02-database.md): tables, relationships, indexes
3. [Order workflow](docs/03-order-workflow.md): statuses and who can change them
4. [User journeys](docs/04-user-journeys.md): the main flows, step by step
5. [Design system](docs/05-design-system.md): brand, two themes, components
6. [Security](docs/06-security.md): roles, Row Level Security, server checks
7. [Roadmap](docs/07-roadmap.md): milestones, starting with the first one

## Tech stack

Next.js · React · TypeScript · Tailwind CSS · shadcn/ui · Supabase (Postgres, Auth, Storage, Realtime) · Vercel · GitHub

## Eswatini basics

- Currency: SZL (Lilangeni), stored as whole cents (`integer`), shown as `E 45.00`
- Phone numbers: `+268`
- Language: English first, siSwati prepared (`packages/i18n`)
- Addresses: a map pin + landmark + instructions. A street name is optional.
- Payments: cash on delivery first. Mobile money and cards later, only through approved providers, confirmed on the server.

## Name

The working name is **Miło**. The name, logo and colours live in one config file
(`packages/config/brand.ts`) so it can be changed later without touching the apps.
