import { FacebookIcon, InstagramIcon, TikTokIcon } from "@/components/ui/icons";
import { cn } from "@/lib/utils";

type Social = { instagram?: string; facebook?: string; tiktok?: string; youtube?: string };

/** Social media icons. An icon links to its page once an address is set; `linkedOnly` hides the others. */
export function SocialLinks({ social, className, linkClassName, iconClassName = "h-4 w-4", linkedOnly = false }: { social?: Social; className?: string; linkClassName?: string; iconClassName?: string; linkedOnly?: boolean }) {
  const icons = [
    { label: "Instagram", Icon: InstagramIcon, href: social?.instagram },
    { label: "Facebook", Icon: FacebookIcon, href: social?.facebook },
    { label: "TikTok", Icon: TikTokIcon, href: social?.tiktok },
  ].filter((i) => !linkedOnly || i.href);
  return (
    <ul className={cn("flex items-center", className)}>
      {icons.map(({ label, Icon, href }) => (
        <li key={label}>
          {href ? (
            <a href={href} target="_blank" rel="noopener noreferrer" title={label} className={linkClassName}>
              <Icon className={iconClassName} aria-hidden="true" />
              <span className="sr-only">ZULLORA on {label}</span>
            </a>
          ) : (
            <span title={label} className={linkClassName}>
              <Icon className={iconClassName} aria-hidden="true" />
              <span className="sr-only">{label}</span>
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}
