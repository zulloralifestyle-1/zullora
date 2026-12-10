"use client";

import Link from "next/link";
import Script from "next/script";
import { useEffect, useState, useSyncExternalStore } from "react";
export { CookieSettingsLink } from "./cookie-settings-link";

/**
 * Cookie consent + consent-gated analytics. GA4/GTM scripts are only injected
 * after the visitor clicks "Accept all". Essential cookies are always set.
 */
const KEY = "mt_consent";
type Consent = "all" | "essential" | null;

function readConsent(): Consent {
  if (typeof document === "undefined") return null;
  const m = document.cookie.match(/(?:^|; )mt_consent=([^;]+)/);
  return m?.[1] === "all" || m?.[1] === "essential" ? (m[1] as Consent) : null;
}
const listeners = new Set<() => void>();
function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}
function writeConsent(v: "all" | "essential") {
  document.cookie = `${KEY}=${v}; Max-Age=${60 * 60 * 24 * 180}; Path=/; SameSite=Lax${location.protocol === "https:" ? "; Secure" : ""}`;
  listeners.forEach((l) => l());
}

export function CookieConsent({ ga4Id, gtmId, initialConsent }: { ga4Id: string; gtmId: string; initialConsent: Consent }) {
  // The server reads the same cookie, so the banner is part of the first paint instead of popping in later.
  const consent = useSyncExternalStore(subscribe, readConsent, () => initialConsent);
  const [forceOpen, setForceOpen] = useState(false);

  useEffect(() => {
    const open = () => setForceOpen(true);
    window.addEventListener("mt:open-consent", open);
    return () => window.removeEventListener("mt:open-consent", open);
  }, []);

  const visible = forceOpen || consent === null;
  const choose = (v: "all" | "essential") => {
    writeConsent(v);
    setForceOpen(false);
  };
  const analyticsOn = consent === "all";
  const validGa = /^G-[A-Z0-9]{4,}$/.test(ga4Id);
  const validGtm = /^GTM-[A-Z0-9]{4,}$/.test(gtmId);

  return (
    <>
      {analyticsOn && validGtm && (
        <Script id="gtm" strategy="afterInteractive">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtmId}');`}
        </Script>
      )}
      {analyticsOn && validGa && !validGtm && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${ga4Id}`} strategy="afterInteractive" />
          <Script id="ga4" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${ga4Id}',{anonymize_ip:true});`}
          </Script>
        </>
      )}
      {visible && (
        <div
          role="dialog"
          aria-label="Cookie preferences"
          className="fixed inset-x-3 bottom-20 z-[80] mx-auto max-w-3xl border border-line bg-white p-3 shadow-soft sm:inset-x-6 sm:bottom-6 sm:flex sm:items-center sm:gap-6 sm:p-4"
        >
          <p className="text-[12px] leading-snug text-muted sm:flex-1 sm:text-[13px]">
            We use cookies to run the store, and analytics only if you allow it.{" "}
            <Link href="/cookie-policy" className="underline">
              Cookie Policy
            </Link>
          </p>
          <div className="mt-2.5 grid grid-cols-2 gap-2 sm:mt-0 sm:flex">
            <button type="button" onClick={() => choose("essential")} className="btn-outline px-3 py-2.5 text-[11px] sm:px-5">
              Essential only
            </button>
            <button type="button" onClick={() => choose("all")} className="btn-primary px-3 py-2.5 text-[11px] sm:px-5">
              Accept all
            </button>
          </div>
        </div>
      )}
    </>
  );
}
