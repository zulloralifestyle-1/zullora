"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { api } from "@/lib/client-api";
import { useToast } from "@/components/providers/toast";
import { ADMIN_ORDER_STATUS_LABELS, type OrderStatusValue } from "@/lib/constants";
import { adminBtn, adminBtnOutline, adminInput } from "./ui";

export function OrderStatusForm({
  orderId,
  allowed,
  paymentMethod,
  paymentStatus,
  canRefund,
  shipment,
  currentStatus,
}: {
  orderId: string;
  currentStatus: OrderStatusValue;
  allowed: OrderStatusValue[];
  paymentMethod: string;
  paymentStatus: string;
  canRefund: boolean;
  shipment: { courier: string; trackingNumber: string; trackingUrl: string; estimatedDelivery: string };
}) {
  const router = useRouter();
  const options = allowed.filter((s) => s !== "REFUNDED" || canRefund);
  const [status, setStatus] = useState<OrderStatusValue | "">(options[0] ?? "");
  const [note, setNote] = useState("");
  const [notify, setNotify] = useState(true);
  const [restock, setRestock] = useState(true);
  const [refundOnline, setRefundOnline] = useState(paymentMethod === "STRIPE");
  const [ship, setShip] = useState(shipment);
  const [base, setBase] = useState(shipment); // what the form was loaded with: only fields edited from this are saved
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const submit = async () => {
    if (!status) return;
    if (status === "CANCELLED" && !confirm("Cancel this order? Reserved stock will be returned to inventory.")) return;
    if (status === "REFUNDED" && !confirm(refundOnline && paymentMethod === "STRIPE" ? "Issue a FULL refund through Stripe and mark this order refunded?" : "Mark this order as refunded? Make sure you have refunded the customer.")) return;
    setBusy(true);
    setMsg(null);
    try {
      const saved = await api<{ notificationWarning?: string }>(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        body: { status, note: note || null, notifyCustomer: notify, restock, refundOnline, shipment: ship, shipmentBase: base, expectedStatus: currentStatus },
      });
      setBase(ship);
      setNote("");
      setMsg(saved?.notificationWarning ?? "Updated");
      router.refresh();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Update failed");
    } finally {
      setBusy(false);
    }
  };

  const showShipment = ["SHIPPED", "OUT_FOR_DELIVERY", "DELIVERED"].includes(status) || Boolean(shipment.trackingNumber);

  return (
    <div className="space-y-4 text-[14px]">
      {options.length ? (
        <>
          <div>
            <label htmlFor="os-status" className="mb-1 block text-[12px] font-medium uppercase tracking-[0.1em]">Move to</label>
            <select id="os-status" className={adminInput} value={status} onChange={(e) => setStatus(e.target.value as OrderStatusValue)}>
              {options.map((s) => <option key={s} value={s}>{ADMIN_ORDER_STATUS_LABELS[s]}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="os-note" className="mb-1 block text-[12px] font-medium uppercase tracking-[0.1em]">Note (shown to customer in email)</label>
            <textarea id="os-note" className={adminInput} rows={2} maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} />
          </div>
          <label className="flex items-center gap-2"><input type="checkbox" checked={notify} onChange={(e) => setNotify(e.target.checked)} className="h-4 w-4 accent-charcoal" />  Note: customer order emails are turned off</label>
          {status === "REFUNDED" && (
            <>
              <label className="flex items-center gap-2"><input type="checkbox" checked={restock} onChange={(e) => setRestock(e.target.checked)} className="h-4 w-4 accent-charcoal" /> Return items to stock</label>
              {paymentMethod === "STRIPE" && paymentStatus === "PAID" && (
                <label className="flex items-center gap-2"><input type="checkbox" checked={refundOnline} onChange={(e) => setRefundOnline(e.target.checked)} className="h-4 w-4 accent-charcoal" /> Refund the card automatically via Stripe</label>
              )}
            </>
          )}
        </>
      ) : (
        <p className="text-muted">No further status changes are possible for this order.</p>
      )}
      {showShipment && (
        <fieldset className="grid gap-2 rounded border border-line p-3">
          <legend className="px-1 text-[12px] font-medium uppercase tracking-[0.1em]">Delivery / tracking</legend>
          <input aria-label="Courier" placeholder="Courier (e.g. Aramex)" className={adminInput} value={ship.courier} onChange={(e) => setShip({ ...ship, courier: e.target.value })} />
          <input aria-label="Tracking number" placeholder="Tracking number" className={adminInput} value={ship.trackingNumber} onChange={(e) => setShip({ ...ship, trackingNumber: e.target.value })} />
          <input aria-label="Tracking URL" placeholder="Tracking URL (https://…)" className={adminInput} value={ship.trackingUrl} onChange={(e) => setShip({ ...ship, trackingUrl: e.target.value })} />
          <input aria-label="Estimated delivery" placeholder="Estimated delivery (only if confirmed)" className={adminInput} value={ship.estimatedDelivery} onChange={(e) => setShip({ ...ship, estimatedDelivery: e.target.value })} />
        </fieldset>
      )}
      <div className="flex flex-wrap gap-2">
        {options.length > 0 && (
          <button type="button" className={adminBtn} disabled={busy} onClick={() => submit()}>
            {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />} Update status
          </button>
        )}
      </div>
      {msg && <p role="status" className="text-[13px]">{msg}</p>}
    </div>
  );
}

export function OrderNoteForm({ orderId }: { orderId: string }) {
  const router = useRouter();
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <form
      className="space-y-2"
      onSubmit={async (e) => {
        e.preventDefault();
        if (!note.trim()) return;
        setBusy(true);
        try {
          await api(`/api/admin/orders/${orderId}/notes`, { body: { note } });
          setNote("");
          router.refresh();
        } finally {
          setBusy(false);
        }
      }}
    >
      <label htmlFor="on-note" className="sr-only">Internal note</label>
      <textarea id="on-note" className={adminInput} rows={2} placeholder="Internal note (staff only)…" value={note} onChange={(e) => setNote(e.target.value)} maxLength={3000} />
      <button type="submit" className={adminBtnOutline} disabled={busy}>Add note</button>
    </form>
  );
}

export function CodPaymentButtons({ orderId, paymentStatus, method = "COD" }: { orderId: string; paymentStatus: string; method?: string }) {
  const cash = method === "COD";
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const set = async (status: "PAID" | "UNPAID") => {
    if (!confirm(status === "PAID" ? (cash ? "Record that the cash for this COD order has been received?" : "Record that the customer has paid this international order?") : "Mark this order as unpaid?")) return;
    setBusy(true);
    try {
      await api(`/api/admin/orders/${orderId}/payment`, { body: { status } });
      router.refresh();
    } catch (e) {
      alert(e instanceof Error ? e.message : "Failed");
    } finally {
      setBusy(false);
    }
  };
  return paymentStatus === "PAID" ? (
    <button type="button" className={adminBtnOutline} disabled={busy} onClick={() => set("UNPAID")}>Mark unpaid</button>
  ) : (
    <button type="button" className={adminBtnOutline} disabled={busy} onClick={() => set("PAID")}>{cash ? "Record cash received" : "Record payment received"}</button>
  );
}

/** International orders: confirm the delivery fee (PKR). Updates the order total. */
export function IntlShippingFeeForm({ orderId, current, pending, locked }: { orderId: string; current: number; pending: boolean; locked: boolean }) {
  const router = useRouter();
  const [fee, setFee] = useState(pending ? "" : (current / 100).toFixed(2));
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  if (locked) return <p className="text-[13px] text-muted">Delivery fee: PKR {(current / 100).toFixed(2)} (order paid — locked).</p>;
  return (
    <form
      className="space-y-2"
      onSubmit={async (e) => {
        e.preventDefault();
        if (fee.trim() === "") return;
        setBusy(true);
        setMsg(null);
        try {
          const r = await api<{ total: number }>(`/api/admin/orders/${orderId}/shipping-fee`, { body: { fee } });
          setMsg(`Saved — new total PKR ${(r.total / 100).toFixed(2)}. Let the customer know the final total.`);
          router.refresh();
        } catch (err) {
          setMsg(err instanceof Error ? err.message : "Failed");
        } finally {
          setBusy(false);
        }
      }}
    >
      <label htmlFor="intl-fee" className="block text-[12px] font-medium">International delivery fee (PKR)</label>
      <div className="flex gap-2">
        <input id="intl-fee" type="number" min="0" step="0.01" required value={fee} onChange={(e) => setFee(e.target.value)} className={adminInput} placeholder="e.g. 85" />
        <button type="submit" disabled={busy} className={adminBtn}>
          {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />} {pending ? "Confirm fee" : "Update fee"}
        </button>
      </div>
      {msg && <p role="status" className="text-[12.5px]">{msg}</p>}
    </form>
  );
}


/**
 * "Confirm order" for pending orders.
 */
export function ConfirmOrderPanel({ orderId, orderNumber }: { orderId: string; orderNumber: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    if (busy) return; // double-click guard
    if (!confirm(`Confirm order ${orderNumber}?`)) return;
    setBusy(true);
    setError(null);
    try {
      await api(`/api/admin/orders/${orderId}/confirm`, { method: "POST", body: {} });
      toast("Order confirmed. Pack it, then mark it Shipped with the courier tracking details.", "success");
      router.refresh();
    } catch (e) {
      setError((e as Error).message || "Could not confirm the order");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form
      className="space-y-3"
      onSubmit={(e) => {
        e.preventDefault();
        void submit();
      }}
    >
      <p className="text-[13px] text-muted">Next steps: pack the parcel, then set the status to <strong className="text-navy">Shipped</strong> and add the courier name and tracking number.</p>
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" className={adminBtn} disabled={busy}>
          {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : null}
          {busy ? "Confirming…" : "Confirm order"}
        </button>
      </div>
      {error && <p role="alert" className="rounded-lg border border-danger/30 bg-[#fdeaea] p-2.5 text-[13px] text-danger">{error}</p>}
    </form>
  );
}
