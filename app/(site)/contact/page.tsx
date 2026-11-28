import type { Metadata } from 'next'
import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { PageHero } from '@/components/site/section'
import { SocialLinks } from '@/components/site/social-links'
import { SALON, whatsappLink } from '@/lib/salon'

export const metadata: Metadata = { title: 'Contact Us', description: 'Find ORAH for AURA at Grafton Pipeline, Freetown. Call, WhatsApp or email us.' }

export default async function ContactPage() {
  const supabase = await createClient()
  const { data: settings } = await supabase.from('site_settings').select('instagram_url, tiktok_url, facebook_url').eq('id', 1).maybeSingle()

  const items = [
    { icon: MapPin, label: 'Location', value: SALON.address },
    { icon: Phone, label: 'Phone', value: SALON.phone, href: SALON.phoneHref },
    { icon: MessageCircle, label: 'WhatsApp', value: SALON.whatsapp, href: whatsappLink(), external: true },
    { icon: Mail, label: 'Email', value: SALON.email, href: `mailto:${SALON.email}` },
    { icon: Clock, label: 'Opening hours', value: `${SALON.hours}. ${SALON.closed}` },
  ]

  return (
    <>
      <PageHero eyebrow="Contact" title="Come and see us" description="We would love to hear from you. Reach out with questions or to book your next appointment." />
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 md:grid-cols-2">
        <div className="flex flex-col gap-6">
          <ul className="flex flex-col divide-y divide-border rounded-2xl border border-border bg-card">
            {items.map(({ icon: Icon, label, value, href, external }) => (
              <li key={label} className="flex gap-4 p-5">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary text-primary">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs uppercase tracking-widest text-muted-foreground">{label}</p>
                  {href ? (
                    <a href={href} {...(external ? { target: '_blank', rel: 'noreferrer' } : {})} className="break-all font-medium hover:text-primary">
                      {value}
                    </a>
                  ) : (
                    <p className="font-medium">{value}</p>
                  )}
                </div>
              </li>
            ))}
          </ul>
          <div className="flex flex-col gap-3">
            <p className="text-sm font-medium">Follow us</p>
            <SocialLinks settings={settings} />
          </div>
        </div>
        <div className="flex flex-col gap-3">
          <div className="aspect-square overflow-hidden rounded-2xl border border-border md:aspect-auto md:h-full md:min-h-96">
            <iframe
              title="Map showing Grafton, Freetown"
              src={`https://www.google.com/maps?q=${encodeURIComponent(SALON.mapQuery)}&output=embed`}
              className="size-full"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
          <p className="text-sm text-muted-foreground">
            Directions: we&apos;re located along the Grafton Pipeline road, Freetown. Call or WhatsApp us when you arrive and we&apos;ll guide you in.
          </p>
        </div>
      </div>
    </>
  )
}
