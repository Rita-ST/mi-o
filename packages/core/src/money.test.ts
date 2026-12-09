import { describe, expect, it } from "vitest";
import { formatSZL } from "./money";

describe("formatSZL", () => {
  it("formats cents as Lilangeni", () => {
    expect(formatSZL(4500)).toBe("E 45.00");
    expect(formatSZL(5)).toBe("E 0.05");
    expect(formatSZL(123456)).toBe("E 1,234.56");
  });

  it("rejects non-integer money", () => {
    expect(() => formatSZL(45.5)).toThrow();
  });
});
