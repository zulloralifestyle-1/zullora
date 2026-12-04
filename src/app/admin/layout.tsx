import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { ToastProvider } from "@/components/providers/toast";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · Admin · ZULLORA" },
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

/** Admin-only typeface (the storefront keeps its own fonts). */
const inter = Inter({ subsets: ["latin"], variable: "--font-admin", display: "swap" });

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`admin-ui ${inter.variable} min-h-screen bg-[#f6f7fb]`}>
      <ToastProvider>{children}</ToastProvider>
    </div>
  );
}
