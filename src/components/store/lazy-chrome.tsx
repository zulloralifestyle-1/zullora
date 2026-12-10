"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { useStore } from "@/components/providers/store";

/**
 * Site chrome that is not needed for the first paint is code-split and loaded on demand,
 * which keeps the initial JavaScript (and hydration work) small — better Core Web Vitals.
 */
const CartDrawer = dynamic(() => import("./cart-drawer").then((m) => m.CartDrawer), { ssr: false });

/** Loads the cart drawer the first time the cart is opened, then keeps it mounted (for its exit animation). */
export function LazyCartDrawer() {
  const { cartOpen } = useStore();
  const [used, setUsed] = useState(false);
  if (cartOpen && !used) setUsed(true); // state adjusted during render (React-recommended pattern)
  return used || cartOpen ? <CartDrawer /> : null;
}
