"use client";

import Link from "next/link";
import { ShoppingBag, Truck } from "lucide-react";
import { Drawer } from "@/components/ui/drawer";
import { useStore } from "@/components/providers/store";
import { formatAED } from "@/lib/money";
import { deliveryNote } from "@/lib/delivery";
import { CartLineRow, FreeShippingMeter } from "./cart-parts";
export { CartLineRow, FreeShippingMeter, QuantityStepper } from "./cart-parts";

export function CartDrawer() {
  const { cart, cartOpen, setCartOpen, settings } = useStore();
  const close = () => setCartOpen(false);
  const lines = cart?.lines ?? [];
  return (
    <Drawer open={cartOpen} onClose={close} title={`Your Bag${cart?.itemCount ? ` (${cart.itemCount})` : ""}`}>
      {lines.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
          <ShoppingBag className="h-10 w-10 text-gold" aria-hidden />
          <p className="mt-5 font-serif text-2xl">Your bag is empty</p>
          <p className="mt-2 text-[14px] text-muted">Discover our latest perfumes, cosmetics, gifts and watches.</p>
          <Link href="/shop" onClick={close} className="btn-primary mt-8">
            Start shopping
          </Link>
        </div>
      ) : (
        <>
          <FreeShippingMeter subtotal={cart!.totals.subtotal - cart!.totals.discount} threshold={cart!.freeShippingThreshold} />
          <p className="mx-6 mt-3 flex items-start gap-2 text-[12px] text-muted">
            <Truck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-dark" aria-hidden /> {deliveryNote(settings.deliveryFee)}
          </p>
          <ul className="flex-1 divide-y divide-line overflow-y-auto px-6">
            {lines.map((l) => (
              <CartLineRow key={l.variantId} line={l} onClose={close} compact />
            ))}
          </ul>
          <div className="border-t border-line bg-white px-6 py-5">
            <div className="flex justify-between text-[15px]">
              <span>Subtotal</span>
              <span className="tabular-nums">{formatAED(cart!.totals.subtotal)}</span>
            </div>
            {cart!.totals.discount > 0 && (
              <div className="mt-1 flex justify-between text-[14px] text-success">
                <span>Discount</span>
                <span>−{formatAED(cart!.totals.discount)}</span>
              </div>
            )}
            <p className="mt-1 text-[12px] text-muted">Delivery and VAT details are calculated at checkout{cart!.vatInclusive ? " · prices include VAT" : ""}.</p>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <Link href="/cart" onClick={close} className="btn-outline px-3">
                View bag
              </Link>
              <Link href="/checkout" onClick={close} className={`btn-primary px-3 ${cart!.hasProblems ? "pointer-events-none opacity-50" : ""}`} aria-disabled={cart!.hasProblems}>
                Checkout
              </Link>
            </div>
          </div>
        </>
      )}
    </Drawer>
  );
}
