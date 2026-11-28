import Link from 'next/link'
import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { SALON, whatsappLink } from '@/lib/salon'
import { Logo } from './logo'
import { SocialLinks } from './social-links'
import { NAV_LINKS } from './site-header'

export async function SiteFooter() {
  const supabase = await createClient()
  const { data: settings } = await supabase
    .from('site_settings')
    .select('instagram_url, tiktok_url, facebook_url')
    .eq('id', 1)
    .maybeSingle()

  return (
    <footer className="bg-foreground text-primary-foreground">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 md:grid-cols-4">
        <div className="flex flex-col gap-4 md:col-span-2">
          <Logo light />
          <p className="max-w-sm font-serif text-xl italic text-primary-foreground/85">{SALON.tagline}</p>
          <SocialLinks settings={settings} light />
        </div>
        <div>
          <h2 className="font-sans text-xs uppercase tracking-[0.2em] text-primary-foreground/60">Explore</h2>
          <ul className="mt-4 flex flex-col gap-2 text-sm">
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-primary-foreground/85 hover:text-primary-foreground">
                  {l.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/book" className="text-primary-foreground/85 hover:text-primary-foreground">
                Book appointment
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h2 className="font-sans text-xs uppercase tracking-[0.2em] text-primary-foreground/60">Visit us</h2>
          <ul className="mt-4 flex flex-col gap-3 text-sm text-primary-foreground/85">
            <li className="flex gap-2">
              <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden="true" /> {SALON.address}
            </li>
            <li className="flex gap-2">
              <Phone className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <a href={SALON.phoneHref} className="hover:text-primary-foreground">{SALON.phone}</a>
            </li>
            <li className="flex gap-2">
              <MessageCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <a href={whatsappLink()} target="_blank" rel="noreferrer" className="hover:text-primary-foreground">
                WhatsApp {SALON.whatsapp}
              </a>
            </li>
            <li className="flex gap-2">
              <Mail className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <a href={`mailto:${SALON.email}`} className="break-all hover:text-primary-foreground">{SALON.email}</a>
            </li>
            <li className="pt-1">
              {SALON.hours}
              <br />
              {SALON.closed}
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-primary-foreground/10">
        <p className="mx-auto max-w-6xl px-4 py-5 text-xs text-primary-foreground/60">
          {`© ${new Date().getFullYear()} ORAH for AURA. All rights reserved.`}
        </p>
      </div>
    </footer>
  )
}
