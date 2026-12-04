import { FacebookIcon, InstagramIcon, TikTokIcon, YouTubeIcon } from "@/components/ui/icons";
import { cn } from "@/lib/utils";

type Social = { instagram?: string; facebook?: string; tiktok?: string; youtube?: string };

/** Social media icon links (opens the profile in a new tab). Only profiles that are set in Admin → Settings are shown. */
export function SocialLinks({ social, className, linkClassName, iconClassName = "h-4 w-4" }: { social: Social; className?: string; linkClassName?: string; iconClassName?: string }) {
  const links = [
    { href: social.instagram, label: "Instagram", Icon: InstagramIcon },
    { href: social.facebook, label: "Facebook", Icon: FacebookIcon },
    { href: social.tiktok, label: "TikTok", Icon: TikTokIcon },
    { href: social.youtube, label: "YouTube", Icon: YouTubeIcon },
  ].filter((l) => l.href);
  if (!links.length) return null;
  return (
    <ul className={cn("flex items-center", className)}>
      {links.map(({ href, label, Icon }) => (
        <li key={label}>
          <a href={href} target="_blank" rel="noopener noreferrer" aria-label={`ZULLORA on ${label}`} title={label} className={linkClassName}>
            <Icon className={iconClassName} />
          </a>
        </li>
      ))}
    </ul>
  );
}
