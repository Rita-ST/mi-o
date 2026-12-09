/**
 * Money is always stored as whole cents of SZL (Lilangeni).
 * 4500 cents = E 45.00. Using integers avoids rounding bugs like 0.1 + 0.2.
 */
export type Cents = number;

export function formatSZL(cents: Cents): string {
  if (!Number.isInteger(cents)) {
    throw new Error(`Money must be whole cents, got ${cents}`);
  }
  const sign = cents < 0 ? "-" : "";
  const abs = Math.abs(cents);
  const whole = Math.floor(abs / 100).toLocaleString("en-US");
  const fraction = String(abs % 100).padStart(2, "0");
  return `${sign}E ${whole}.${fraction}`;
}
