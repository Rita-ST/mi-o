import { describe, expect, it } from "vitest";
import { canTransition, nextStatuses } from "./order-machine";

describe("order state machine", () => {
  it("lets the restaurant confirm a pending order", () => {
    expect(canTransition("pending", "confirmed", "restaurant")).toBe(true);
  });

  it("never lets a customer mark an order delivered", () => {
    expect(canTransition("on_the_way", "delivered", "customer")).toBe(false);
  });

  it("lets a customer cancel only while pending", () => {
    expect(canTransition("pending", "cancelled", "customer")).toBe(true);
    expect(canTransition("confirmed", "cancelled", "customer")).toBe(false);
  });

  it("does not allow skipping steps", () => {
    expect(canTransition("pending", "delivered", "admin")).toBe(false);
  });

  it("shows a rider only the next delivery step", () => {
    expect(nextStatuses("assigned", "rider")).toEqual(["picked_up"]);
  });

  it("only admins refund", () => {
    expect(nextStatuses("delivered", "admin")).toEqual(["refunded"]);
    expect(nextStatuses("delivered", "restaurant")).toEqual([]);
  });
});

describe("isFinal", () => {
  it("knows cancelled and refunded are the end", async () => {
    const { isFinal } = await import("./order-machine");
    expect(isFinal("cancelled")).toBe(true);
    expect(isFinal("refunded")).toBe(true);
    expect(isFinal("delivered")).toBe(false); // can still be refunded
  });
});
