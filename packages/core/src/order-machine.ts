/**
 * The order state machine (see docs/03-order-workflow.md).
 *
 * IMPORTANT: this copy is for the UI only, to decide which buttons to show.
 * The real check happens in the database function `transition_order`,
 * so a changed browser can never skip a step.
 */
export const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "preparing",
  "ready_for_pickup",
  "assigned",
  "picked_up",
  "on_the_way",
  "delivered",
  "cancelled",
  "refunded",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];
export type Actor = "customer" | "restaurant" | "rider" | "admin" | "system";

type Transition = { from: OrderStatus; to: OrderStatus; actors: readonly Actor[] };

export const ORDER_TRANSITIONS: readonly Transition[] = [
  { from: "pending", to: "confirmed", actors: ["restaurant", "admin"] },
  { from: "pending", to: "cancelled", actors: ["customer", "restaurant", "admin"] },
  { from: "confirmed", to: "preparing", actors: ["restaurant", "admin"] },
  { from: "confirmed", to: "cancelled", actors: ["restaurant", "admin"] },
  { from: "preparing", to: "ready_for_pickup", actors: ["restaurant", "admin"] },
  { from: "preparing", to: "cancelled", actors: ["admin"] },
  { from: "ready_for_pickup", to: "assigned", actors: ["system", "admin"] },
  { from: "assigned", to: "picked_up", actors: ["rider", "admin"] },
  { from: "picked_up", to: "on_the_way", actors: ["rider", "admin"] },
  { from: "on_the_way", to: "delivered", actors: ["rider", "admin"] },
  { from: "delivered", to: "refunded", actors: ["admin"] },
];

export function canTransition(from: OrderStatus, to: OrderStatus, actor: Actor): boolean {
  return ORDER_TRANSITIONS.some(
    (t) => t.from === from && t.to === to && t.actors.includes(actor),
  );
}

/** The statuses this actor may move the order to next (for showing buttons). */
export function nextStatuses(from: OrderStatus, actor: Actor): OrderStatus[] {
  return ORDER_TRANSITIONS.filter((t) => t.from === from && t.actors.includes(actor)).map(
    (t) => t.to,
  );
}

/** True when nobody can move the order any further (cancelled, refunded). */
export function isFinal(status: OrderStatus): boolean {
  return !ORDER_TRANSITIONS.some((t) => t.from === status);
}
