# Working on Miło

Food delivery platform for Eswatini (launch area: Siphofaneni). Read `docs/` first.

## Rules
- Work in small milestones (see `docs/07-roadmap.md`), one branch + PR each, meaningful commits.
- After each milestone explain: what was built, important files, how it works, commands, how to test, limitations. The owner wants to understand the code.
- Never silently replace working functionality.
- Never invent credentials, API keys, payment integrations, delivery fees, ratings, delivery times or real business info.
- Demo data is always marked (`is_demo`, "Demo" badge). Keep it separate from production data.
- Never trust prices/totals from the frontend; recalculate on the server.
- Service-role keys and secrets only in server code / env vars.
- Money in integer cents (SZL). Phone numbers +268. Addresses = pin + landmark, street optional.
- Branding (name "Miło", logo, colours) comes from `packages/config/brand.ts`.
- Two themes (Dark, Glow) via CSS variables. Logo is black and white only.
- Stack: Next.js, React, TypeScript, Tailwind, shadcn/ui, Supabase, Vercel.
