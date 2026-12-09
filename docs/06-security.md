# 6. Security

## Rules that never bend

1. **The browser is never trusted.** Prices, fees, discounts, commissions and totals are
   recalculated in the database function `place_order`. Whatever the browser sends is ignored.
2. **The service-role key never reaches the browser.** It is only used in server code
   (Server Actions, Route Handlers, Edge Functions) and lives in Vercel env vars.
   Browser code uses the `anon` key, which can only do what RLS allows.
3. **Every table has Row Level Security on.** No table is readable "by default".
4. **Status and payment changes only go through functions** (`transition_order`,
   `confirm_cash_payment`, `issue_refund`), which check the caller's role.
5. **No card numbers stored.** Payments only keep the provider's reference.
6. **A payment is "paid" only after confirmation** from the provider (checked on the server)
   or from the rider's cash confirmation, never because the frontend said so.

## Who can see what (RLS summary)

| Table | Customer | Restaurant staff | Rider | Admin |
|---|---|---|---|---|
| `restaurants` (approved) | read | read; update **own** | read | all |
| `menu_items` | read available | write **own restaurant** | — | all |
| `customer_addresses` | **own** only | — | — | read (support) |
| `orders` | **own** | **own restaurant** | **assigned to me** | all |
| `order_status_history` | own orders | own restaurant | own deliveries | all |
| `deliveries` | own order (rider name, phone shown) | own restaurant | **own** | all |
| `payments` | own (read) | own restaurant (read) | own cash (via function) | all |
| `delivery_partners` | — | — | **own** | all |
| `audit_logs` | — | — | — | super_admin read |

Example policy:

```sql
-- Restaurant staff can read orders of restaurants they work at.
create policy "staff read own restaurant orders" on orders
for select using (
  exists (
    select 1 from restaurant_staff s
    where s.restaurant_id = orders.restaurant_id
      and s.user_id = auth.uid()
  )
);
```

## Other protections

| Topic | How |
|---|---|
| Auth | Supabase Auth, phone OTP (+268), short sessions, refresh tokens |
| Admin app | separate domain, admin check on every server request (middleware), 2FA later |
| Input | zod validation on the server, length limits, no raw HTML rendered |
| Uploads | Storage buckets with policies; images only (type + size checked), rider ID documents in a **private** bucket, signed URLs |
| Rate limiting | sign-in, OTP, order placement, search (Vercel middleware + Upstash/Redis or Supabase function counters) |
| Customer data | phone shown to the rider only during an active delivery; no address in URLs |
| Audit | trigger-based `audit_logs` for: approvals, commission changes, refunds, role changes, manual status changes |
| Secrets | `.env.local` never committed; `.env.example` lists names only |
| Dependencies | Dependabot + `pnpm audit` in CI |
