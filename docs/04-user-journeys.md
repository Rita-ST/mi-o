# 4. User journeys

## A. Customer orders food

```mermaid
flowchart TD
  A[Open Miło] --> B{Location known?}
  B -- no --> C[Pick town e.g. Siphofaneni<br/>or drop a pin]
  B -- yes --> D[Home: status bubbles, cravings, offers, restaurants]
  C --> D
  D --> E[Search / tap a craving / tap a restaurant]
  E --> F[Restaurant page: menu, hours, delivery estimate]
  F --> G[Food details: size, sauce, extras, quantity, note]
  G --> H[Add to cart]
  H --> I[Cart: edit, remove, see subtotal + fee + discount]
  I --> J{Signed in?}
  J -- no --> K[Phone number +268 → SMS code]
  J -- yes --> L
  K --> L[Checkout: address pin + landmark + instructions,<br/>payment = cash]
  L --> M[Place order → server recalculates total]
  M --> N[Tracking page: live status, rider details when assigned]
  N --> O[Delivered → rate the order]
```

Things that matter in Eswatini:
- No street address needed: **pin + landmark** ("next to Siphofaneni clinic").
- Phone sign-in, not email.
- Cash first, the total shown is exactly what the rider asks for.
- Pages must load on slow mobile data.

## B. Restaurant joins and handles an order

```mermaid
flowchart TD
  A[Register business] --> B[Business info, registration number,<br/>location pin, photos, hours]
  B --> C[Submit for verification]
  C --> D{Admin review}
  D -- rejected --> B
  D -- approved --> E[Build menu: categories, items, prices, options]
  E --> F[Go live]
  F --> G[New order alert: sound + screen]
  G --> H{Accept?}
  H -- no --> I[Reject with reason]
  H -- yes --> J[Confirmed → Preparing → Ready for pickup]
  J --> K[Rider collects]
```

Staff only ever see **their own restaurant**.

## C. Rider delivers

```mermaid
flowchart TD
  A[Apply: ID, phone, vehicle] --> B{Admin verifies}
  B -- approved --> C[Toggle Available]
  C --> D[Delivery offer: pickup + drop-off area + earning]
  D --> E{Accept?}
  E -- yes --> F[Navigate to restaurant]
  F --> G[Picked up]
  G --> H[Navigate to customer pin + landmark, call button]
  H --> I[Delivered + cash collected]
  I --> J[Earnings updated]
```

Only **approved** riders get real jobs.

## D. Admin

- Approve or reject restaurants and riders (documents, registration).
- Watch live orders, step in (cancel, reassign rider).
- Handle complaints and refunds.
- Create offers (family, students, seniors) and **status stories** (promos, job posts).
- Set service areas (draw Siphofaneni on a map), delivery fees, commission.
- Reports: orders per day, revenue, commission, restaurant earnings, rider fees, cancellations.
- Every sensitive action is written to `audit_logs`.

## E. Status stories (home page bubbles)

1. Admin (or a restaurant, later) creates a story: type (promo / job / news),
   audience (family / students / seniors / everyone), image, text, button, dates, area.
2. Customers in that area see the bubble on the home page.
3. Tapping opens the story. The ring turns grey once viewed (`story_views`).
4. The button leads to a restaurant, an offer or a job post.
