"use client";

import { useEffect, useState } from "react";
import { ScrollReveal } from "@/components/ui/scroll-reveal";

let firstLoad = true;

/**
 * Re-mounts on every navigation: fades the new page in and wires up scroll-reveal for its sections.
 * The very first page is never faded: Chrome does not count content that starts transparent as
 * "painted", which ruined (or completely removed) the Largest Contentful Paint measurement.
 */
export default function StoreTemplate({ children }: { children: React.ReactNode }) {
  const [animate] = useState(() => typeof window !== "undefined" && !firstLoad);
  useEffect(() => {
    firstLoad = false;
  }, []);
  return (
    <div className={animate ? "page-enter" : undefined}>
      <ScrollReveal />
      {children}
    </div>
  );
}
