# 7. Roadmap

Small milestones. Each one ends with: what was built, important files, how it works,
commands to run, how to test, what's still missing. Each milestone is its own Git branch
and pull request.

| # | Milestone | Result you can see |
|---|---|---|
| **0** | **Project setup** | Monorepo (pnpm + Turborepo), 4 empty Next.js apps, shared `ui`, `core`, `config` packages, lint + typecheck in GitHub Actions, customer app deployed on Vercel |
| **1** | **Design system + home page** | Brand config, Logo, two themes with toggle, Button, cards, StoryViewer… Home page built from the canvas with **demo data** |
| 2 | Discovery + restaurant page + food modal | Search, filters (cuisine, price, open now), sorting, menu with categories, options, quantity |
| 3 | Cart + checkout UI | Cart in local state, checkout form with map pin + landmark, order summary (still no backend) |
| 4 | Supabase foundation | Migrations for the schema, RLS policies, demo seed (`is_demo = true`), phone sign-in |
| 5 | Real ordering | `place_order` function, server-calculated totals, order tracking page with Realtime |
| 6 | Restaurant portal | Onboarding, verification status, menu editor, live incoming orders, accept/reject, prep statuses |
| 7 | Rider app (PWA) | Registration, availability, offers, pickup/drop-off, cash confirmation, earnings |
| 8 | Admin dashboard | Verifications, orders, refunds, service areas, fees, commission, stories, offers, reports, audit log |
| 9 | Launch prep Siphofaneni | Real restaurants onboarded, real photos, legal pages, monitoring, backups |
| Later | Mobile money (approved provider), siSwati, business map with reviews, groceries, ride-hailing |

## Milestone 0 – what happens first

```bash
# Requires Node 20+ and pnpm
pnpm dlx create-turbo@latest      # then reshape into apps/ + packages/
pnpm --filter customer dev        # http://localhost:3000
```

Branch: `milestone-0-setup`.

Done when:
- `pnpm install && pnpm build` works from a clean clone
- `pnpm lint` and `pnpm typecheck` pass in CI
- the customer app shows the Miło logo on Vercel
