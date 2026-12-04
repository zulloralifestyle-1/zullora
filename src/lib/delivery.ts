/** Delivery wording used across the store (header, product pages, cart, footer…). Follows the delivery fee set in Admin → Store settings. */

const aed = (fils: number) => {
  const v = Math.round(fils) / 100;
  return Number.isInteger(v) ? String(v) : v.toFixed(2);
};

/** "Delivery charges Rs. 250 across Pakistan (charges may vary according to your location) · Worldwide delivery available" */
export function deliveryNote(feeFils: number) {
  return `Delivery charges Rs. ${aed(feeFils)} across Pakistan (charges may vary according to your location) · Worldwide delivery available`;
}

/** "Rs. 250 delivery across Pakistan · worldwide delivery" — for tight spaces. */
export function deliveryShort(feeFils: number) {
  return `Rs. ${aed(feeFils)} delivery across Pakistan · worldwide delivery`;
}

export const deliveryVaries = "may vary according to your location";
