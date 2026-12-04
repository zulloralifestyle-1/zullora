/** All money is stored as integer fils (1 PKR = 100 paisa; the legacy "fils" naming in the code means paisa). */

export function aedToFils(aed: number | string): number {
  const n = typeof aed === "string" ? Number(aed) : aed;
  if (!Number.isFinite(n)) throw new Error("Invalid amount");
  return Math.round(n * 100);
}

export function filsToAed(fils: number): number {
  return fils / 100;
}

const whole = new Intl.NumberFormat("en-PK", { maximumFractionDigits: 0 });
const fractional = new Intl.NumberFormat("en-PK", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** "Rs. 12,500" (paisa shown only when the amount has them). Name kept from the original codebase. */
export function formatAED(fils: number): string {
  const v = fils / 100;
  return `Rs. ${Number.isInteger(v) ? whole.format(v) : fractional.format(v)}`;
}

/** Plain decimal string for feeds / schema.org: "1250.00" */
export function filsToDecimalString(fils: number): string {
  return (fils / 100).toFixed(2);
}

export function discountPercent(regular: number, sale: number | null | undefined): number {
  if (!sale || sale >= regular || regular <= 0) return 0;
  return Math.round(((regular - sale) / regular) * 100);
}

/** A product listed with price 0 is "Coming soon": shown with its name and photo, not yet for sale. */
export const isComingSoonPrice = (fils: number) => fils <= 0;
