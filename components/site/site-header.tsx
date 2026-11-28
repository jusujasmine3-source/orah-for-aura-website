import Link from 'next/link'
import { getSessionProfile } from '@/lib/supabase/server'
import { buttonVariants } from '@/components/ui/button'
import { Logo } from './logo'
import { MobileNav } from './mobile-nav'
import { cn } from '@/lib/utils'

export const NAV_LINKS = [
  { href: '/about', label: 'About' },
  { href: '/services', label: 'Services' },
  { href: '/gallery', label: 'Gallery' },
  { href: '/team', label: 'Our Team' },
  { href: '/reviews', label: 'Reviews' },
  { href: '/contact', label: 'Contact' },
]

export async function SiteHeader() {
  const { user, profile } = await getSessionProfile()
  const accountHref = profile?.role === 'admin' ? '/admin' : user ? '/account' : '/auth/login'
  const accountLabel = profile?.role === 'admin' ? 'Dashboard' : user ? 'My account' : 'Sign in'

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 md:h-20">
        <Logo />
        <nav aria-label="Main" className="hidden items-center gap-6 lg:flex">
          {NAV_LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="text-sm text-foreground/80 transition-colors hover:text-primary">
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-2 lg:flex">
          <Link href={accountHref} className={cn(buttonVariants({ variant: 'ghost' }), 'h-10 px-4')}>
            {accountLabel}
          </Link>
          <Link href="/book" className={cn(buttonVariants(), 'h-10 rounded-full px-5')}>
            Book appointment
          </Link>
        </div>
        <MobileNav links={NAV_LINKS} accountHref={accountHref} accountLabel={accountLabel} />
      </div>
    </header>
  )
}
