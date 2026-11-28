import { cn } from '@/lib/utils'

type Settings = { instagram_url: string | null; tiktok_url: string | null; facebook_url: string | null } | null

export function SocialLinks({ settings, light = false }: { settings: Settings; light?: boolean }) {
  const links = [
    { label: 'Instagram', href: settings?.instagram_url },
    { label: 'TikTok', href: settings?.tiktok_url },
    { label: 'Facebook', href: settings?.facebook_url },
  ]
  return (
    <ul className="flex flex-wrap gap-2" aria-label="Social media">
      {links.map((l) => (
        <li key={l.label}>
          {l.href ? (
            <a
              href={l.href}
              target="_blank"
              rel="noreferrer"
              className={cn(
                'inline-flex rounded-full border px-4 py-1.5 text-xs uppercase tracking-widest transition-colors',
                light
                  ? 'border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10'
                  : 'border-border text-foreground hover:bg-secondary',
              )}
            >
              {l.label}
            </a>
          ) : (
            <span
              title="Link coming soon"
              className={cn(
                'inline-flex rounded-full border px-4 py-1.5 text-xs uppercase tracking-widest opacity-60',
                light ? 'border-primary-foreground/30 text-primary-foreground' : 'border-border text-foreground',
              )}
            >
              {l.label}
            </span>
          )}
        </li>
      ))}
    </ul>
  )
}
