import { FacebookIcon, InstagramIcon, TikTokIcon } from "@/components/ui/icons";
import { cn } from "@/lib/utils";

type Social = { instagram?: string; facebook?: string; tiktok?: string; youtube?: string };

/** Social media icons — display only (no links), as the business asked. The `social` prop is kept for the callers. */
export function SocialLinks({ className, linkClassName, iconClassName = "h-4 w-4" }: { social?: Social; className?: string; linkClassName?: string; iconClassName?: string }) {
  const icons = [
    { label: "Instagram", Icon: InstagramIcon },
    { label: "Facebook", Icon: FacebookIcon },
    { label: "TikTok", Icon: TikTokIcon },
  ];
  return (
    <ul className={cn("flex items-center", className)}>
      {icons.map(({ label, Icon }) => (
        <li key={label}>
          <span title={label} className={linkClassName}>
            <Icon className={iconClassName} aria-hidden="true" />
            <span className="sr-only">{label}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
