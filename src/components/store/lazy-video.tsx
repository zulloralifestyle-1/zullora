"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Keeps a muted, looping banner video playing: browsers can pause autoplay videos (tab switch, power saving,
 * scrolling away, slow start). This asks the browser to play again whenever that happens.
 */
export function useKeepPlaying(ref: React.RefObject<HTMLVideoElement | null>, active: boolean) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !active) return;
    el.muted = true;
    const play = () => {
      if (document.hidden || !el.isConnected) return;
      const p = el.play();
      if (p) p.catch(() => undefined);
    };
    const onPause = () => { if (!el.ended && !document.hidden) setTimeout(play, 250); };
    const onVisible = () => { if (!document.hidden) play(); };
    el.addEventListener("loadeddata", play);
    el.addEventListener("canplay", play);
    el.addEventListener("pause", onPause);
    el.addEventListener("stalled", play);
    el.addEventListener("error", () => setTimeout(() => { el.load(); play(); }, 1500));
    document.addEventListener("visibilitychange", onVisible);
    // Battery-saver modes block autoplay until the visitor touches the page.
    const onTouch = () => { if (el.paused) play(); };
    const gestures = ["touchstart", "touchend", "click", "scroll"] as const;
    gestures.forEach((g) => window.addEventListener(g, onTouch, { passive: true }));
    const io = new IntersectionObserver((entries) => { if (entries.some((e) => e.isIntersecting)) play(); }, { threshold: 0.1 });
    io.observe(el);
    play();
    return () => {
      el.removeEventListener("loadeddata", play);
      el.removeEventListener("canplay", play);
      el.removeEventListener("pause", onPause);
      el.removeEventListener("stalled", play);
      document.removeEventListener("visibilitychange", onVisible);
      gestures.forEach((g) => window.removeEventListener(g, onTouch));
      io.disconnect();
    };
  }, [ref, active]);
}

/**
 * MP4 first, because many phones (iPhones especially) cannot play our WebM files.
 * Each file in /public/videos has an .mp4 copy beside it.
 */
export function VideoSources({ src }: { src: string }) {
  const webm = src.endsWith(".webm");
  return (
    <>
      {webm && src.startsWith("/videos/") && <source src={src.replace(/\.webm$/, ".mp4")} type="video/mp4" />}
      <source src={src} type={webm ? "video/webm" : "video/mp4"} />
    </>
  );
}

/**
 * Looping, muted banner video that only starts downloading when it is close to the viewport
 * so it never competes with the first paint.
 */
export function LazyVideo({ src, className }: { src: string; poster?: string | null; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [load, setLoad] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setLoad(true);
          io.disconnect();
        }
      },
      { rootMargin: "400px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Sources are added late, so the element has to be told to read them.
  useEffect(() => {
    if (load) ref.current?.load();
  }, [load, src]);

  useKeepPlaying(ref, load);

  return (
    <video ref={ref} aria-hidden className={className} autoPlay muted loop playsInline preload="auto" tabIndex={-1}>
      {load && <VideoSources src={src} />}
    </video>
  );
}
