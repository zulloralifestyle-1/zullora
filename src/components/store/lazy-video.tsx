"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Looping, muted banner video that only starts downloading when it is close to the viewport
 * (and not for visitors with data-saver or reduced motion), so it never competes with the first paint.
 */
export function LazyVideo({ src, poster, className }: { src: string; poster?: string | null; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [load, setLoad] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (conn?.saveData || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setLoad(true);
          io.disconnect();
        }
      },
      { rootMargin: "300px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return <video ref={ref} aria-hidden className={className} src={load ? src : undefined} poster={poster ?? undefined} autoPlay muted loop playsInline preload="none" tabIndex={-1} />;
}
