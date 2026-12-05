"use client";

import { useState } from "react";
import { Tag, X } from "lucide-react";
import { useStore, type CartData } from "@/components/providers/store";
import { formatPKR } from "@/lib/money";

export function CouponBox() {
  const { cart, applyCoupon, removeCoupon } = useStore();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const applied = cart?.coupon && !cart.coupon.error ? cart.coupon.code : null;

  if (applied)
    return (
      <div className="flex items-center justify-between bg-sand px-4 py-3 text-[14px]">
        <span className="flex items-center gap-2">
          <Tag className="h-4 w-4 text-gold-dark" aria-hidden /> Code <strong>{applied}</strong> applied
        </span>
        <button type="button" onClick={() => removeCoupon()} className="p-1 text-muted hover:text-danger" aria-label="Remove coupon">
          <X className="h-4 w-4" />
        </button>
      </div>
    );

  const apply = async () => {
    if (!code.trim()) return;
    setBusy(true);
    const err = await applyCoupon(code.trim());
    setBusy(false);
    setError(err);
    if (!err) setCode("");
  };

  return (
    // Not a <form>: the box sits inside the checkout form, and nested forms are invalid HTML (hydration error).
    <div>
      <label htmlFor="coupon" className="label">
        Discount code
      </label>
      <div className="flex gap-2">
        <input
          id="coupon"
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              void apply();
            }
          }}
          className="input uppercase" maxLength={50} autoComplete="off" aria-invalid={Boolean(error)} aria-describedby="coupon-err" />
        <button type="button" onClick={() => void apply()} disabled={busy} className="btn-outline shrink-0 px-5">
          Apply
        </button>
      </div>
      <p id="coupon-err" className="field-error" role="alert">
        {error ?? (cart?.coupon?.error ? cart.coupon.error : "")}
      </p>
    </div>
  );
}

export function TotalsTable({ cart, showShipping = true }: { cart: CartData; showShipping?: boolean }) {
  const t = cart.totals;
  const row = "flex justify-between py-1.5 text-[14px]";
  return (
    <dl>
      <div className={row}>
        <dt>Subtotal</dt>
        <dd className="tabular-nums">{formatPKR(t.subtotal)}</dd>
      </div>
      {t.discount > 0 && (
        <div className={`${row} text-success`}>
          <dt>Discount{cart.coupon ? ` (${cart.coupon.code})` : ""}</dt>
          <dd className="tabular-nums">−{formatPKR(t.discount)}</dd>
        </div>
      )}
      {showShipping && (
        <div className={row}>
          <dt>Delivery</dt>
          <dd className="text-right tabular-nums">{cart.shippingPending ? <span className="text-[13px] text-muted">Confirmed after ordering</span> : t.shippingFee === 0 ? "Free" : formatPKR(t.shippingFee)}</dd>
        </div>
      )}
      {t.codFee > 0 && (
        <div className={row}>
          <dt>Cash on Delivery fee</dt>
          <dd className="tabular-nums">{formatPKR(t.codFee)}</dd>
        </div>
      )}
      <div className={`${row} text-muted`}>
        <dt>VAT ({cart.vatRatePercent}%){cart.vatInclusive ? " included" : ""}</dt>
        <dd className="tabular-nums">{formatPKR(t.vatAmount)}</dd>
      </div>
      <div className="mt-3 flex justify-between border-t border-line pt-4 text-[17px] font-medium">
        <dt>Total{cart.shippingPending ? <span className="block text-[12px] font-normal text-muted">excl. international delivery</span> : null}</dt>
        <dd className="tabular-nums">{formatPKR(t.total)}</dd>
      </div>
    </dl>
  );
}
