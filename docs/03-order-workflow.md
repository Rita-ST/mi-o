# 3. Order workflow

An order moves through fixed statuses. **Only the database function
`transition_order(order_id, new_status, note)` can change a status.** It checks:

1. Is this move allowed from the current status?
2. Is the person making it allowed to (their role, and their restaurant / their delivery)?
3. Then it updates `orders.status` and writes a row to `order_status_history`.

Nobody can `update orders set status = …` directly: RLS blocks it.

## Status diagram

```mermaid
stateDiagram-v2
  [*] --> pending: customer places order
  pending --> confirmed: restaurant accepts
  pending --> cancelled: customer / restaurant / admin
  confirmed --> preparing: restaurant
  confirmed --> cancelled: restaurant / admin
  preparing --> ready_for_pickup: restaurant
  preparing --> cancelled: admin only
  ready_for_pickup --> assigned: rider accepted (system)
  assigned --> picked_up: rider
  picked_up --> on_the_way: rider
  on_the_way --> delivered: rider (+ cash collected)
  delivered --> refunded: admin / finance
  cancelled --> [*]
  delivered --> [*]
  refunded --> [*]
```

## Who can do what

| From → To | Customer | Restaurant | Rider | Admin |
|---|:-:|:-:|:-:|:-:|
| pending → confirmed | | ✅ | | ✅ |
| pending → cancelled | ✅ (only while pending) | ✅ | | ✅ |
| confirmed → preparing | | ✅ | | ✅ |
| confirmed → cancelled | | ✅ | | ✅ |
| preparing → ready_for_pickup | | ✅ | | ✅ |
| preparing → cancelled | | | | ✅ |
| ready_for_pickup → assigned | | | system | ✅ |
| assigned → picked_up | | | ✅ (own delivery) | ✅ |
| picked_up → on_the_way | | | ✅ | ✅ |
| on_the_way → delivered | | | ✅ | ✅ |
| delivered → refunded | | | | ✅ finance |

Customers **cannot** mark anything delivered or paid.

## Rider assignment

Riders often get the job **while the food is still being prepared**, so they arrive on time.
That is tracked in `deliveries.status` (`offered → accepted → at_restaurant…`), separate
from the order status the customer sees. When the restaurant marks the order
`ready_for_pickup` and a rider has accepted, the order moves to `assigned`.

Only riders with `delivery_partners.status = 'approved'` and `is_available = true`
inside the order's service area can be offered a delivery.

## Cash orders

1. Order placed → payment row `status = 'awaiting_cash'`.
2. Rider marks delivered and enters the cash amount collected.
3. Payment → `paid` **only** if the amount matches `orders.total_cents`; otherwise it is flagged for admin.

## In code

The same transition table lives in `packages/core/order-machine.ts` so the UI only shows
buttons that are allowed. That is **for display only**: the database function is the
real check.
