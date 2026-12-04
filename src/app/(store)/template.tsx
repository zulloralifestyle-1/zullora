import { ScrollReveal } from "@/components/ui/scroll-reveal";

/** Re-mounts on every navigation: fades the new page in and wires up scroll-reveal for its sections. */
export default function StoreTemplate({ children }: { children: React.ReactNode }) {
  return (
    <div className="page-enter">
      <ScrollReveal />
      {children}
    </div>
  );
}
