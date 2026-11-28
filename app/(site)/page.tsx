import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, MessageCircle } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { buttonVariants } from '@/components/ui/button'
import { ServiceCard } from '@/components/site/service-card'
import { Eyebrow, Stars } from '@/components/site/section'
import { SocialLinks } from '@/components/site/social-links'
import { SALON, whatsappLink, type Service } from '@/lib/salon'
import { cn } from '@/lib/utils'

export default async function HomePage() {
  const supabase = await createClient()
  const [{ data: services }, { data: gallery }, { data: reviews }, { data: settings }] = await Promise.all([
    supabase.from('services').select('*').eq('is_active', true).order('sort_order').limit(3),
    supabase.from('gallery').select('id, title, image_url').order('created_at', { ascending: false }).limit(4),
    supabase.from('reviews').select('id, name, rating, comment').eq('is_approved', true).order('created_at', { ascending: false }).limit(3),
    supabase.from('site_settings').select('instagram_url, tiktok_url, facebook_url').eq('id', 1).maybeSingle(),
  ])

  return (
    <>
      <section className="relative overflow-hidden">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 md:grid-cols-2 md:py-20">
          <div className="flex flex-col gap-6">
            <Eyebrow>Grafton Pipeline · Freetown</Eyebrow>
            <h1 className="text-5xl font-medium leading-[1.05] md:text-7xl">
              Beauty begins with <span className="italic text-primary">AURA</span> @ ORAH
            </h1>
            <p className="max-w-md text-pretty text-lg leading-relaxed text-muted-foreground">
              Welcome to ORAH for AURA — a full-service hair salon for women, men and children. From flawless braids
              to seamless wig installs, we create looks that make you feel like yourself, only more radiant.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/book" className={cn(buttonVariants(), 'h-12 rounded-full px-7 text-base')}>
                Book appointment
              </Link>
              <a
                href={whatsappLink('Hello ORAH for AURA, I would like to book an appointment.')}
                target="_blank"
                rel="noreferrer"
                className={cn(buttonVariants({ variant: 'outline' }), 'h-12 rounded-full px-6 text-base')}
              >
                <MessageCircle aria-hidden="true" /> Book on WhatsApp
              </a>
            </div>
            <p className="text-sm text-muted-foreground">{SALON.hours} · {SALON.closed}</p>
          </div>
          <div className="relative">
            <div className="absolute -right-10 -top-10 size-72 rounded-full bg-secondary" aria-hidden="true" />
            <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] rounded-tl-[10rem]">
              <Image src="/images/hero.png" alt="Woman with long knotless braids styled at ORAH for AURA" fill priority sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
            </div>
          </div>
        </div>
      </section>

      <section className="bg-muted">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 md:grid-cols-2 md:py-24">
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl">
            <Image src="/images/salon.png" alt="Inside the ORAH for AURA salon" fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
          </div>
          <div className="flex flex-col gap-5">
            <Eyebrow>Our salon</Eyebrow>
            <h2 className="text-4xl font-medium leading-tight md:text-5xl">A calm, elegant space made for you</h2>
            <p className="text-pretty leading-relaxed text-muted-foreground">
              ORAH for AURA combines skilled hands, quality products and genuine care. Whether it&apos;s your first
              protective style or a full transformation, our stylists take time to understand what you want — and
              deliver it beautifully.
            </p>
            <Link href="/about" className="inline-flex items-center gap-2 font-medium text-primary hover:underline">
              Our story <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 md:py-24">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-3">
            <Eyebrow>Featured services</Eyebrow>
            <h2 className="text-4xl font-medium md:text-5xl">Signature styles</h2>
          </div>
          <Link href="/services" className="inline-flex items-center gap-2 font-medium text-primary hover:underline">
            All services <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {(services as Service[] | null)?.map((s) => <ServiceCard key={s.id} service={s} />)}
        </div>
      </section>

      <section className="bg-secondary/60">
        <div className="mx-auto max-w-6xl px-4 py-16 md:py-24">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div className="flex flex-col gap-3">
              <Eyebrow>Featured hairstyles</Eyebrow>
              <h2 className="text-4xl font-medium md:text-5xl">Fresh from the chair</h2>
            </div>
            <Link href="/gallery" className="inline-flex items-center gap-2 font-medium text-primary hover:underline">
              View gallery <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {gallery?.map((g, i) => (
              <div key={g.id} className={cn('relative aspect-[3/4] overflow-hidden rounded-2xl', i % 2 === 1 && 'md:translate-y-8')}>
                <Image src={g.image_url} alt={g.title || 'Hairstyle by ORAH for AURA'} fill sizes="(min-width: 768px) 25vw, 50vw" className="object-cover" />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 md:py-24">
        <div className="mb-10 flex flex-col gap-3 text-center">
          <Eyebrow>Kind words</Eyebrow>
          <h2 className="text-4xl font-medium md:text-5xl">Loved by our clients</h2>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {reviews?.map((r) => (
            <figure key={r.id} className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-6">
              <Stars rating={r.rating} />
              <blockquote className="flex-1 font-serif text-xl leading-snug">{`“${r.comment}”`}</blockquote>
              <figcaption className="text-sm text-muted-foreground">{r.name}</figcaption>
            </figure>
          ))}
        </div>
        <div className="mt-8 text-center">
          <Link href="/reviews" className="inline-flex items-center gap-2 font-medium text-primary hover:underline">
            Read more or leave a review <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </section>

      <section className="px-4 pb-20">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-6 rounded-[2rem] bg-primary px-6 py-14 text-center text-primary-foreground">
          <h2 className="max-w-2xl text-4xl font-medium md:text-5xl">Ready for your next look?</h2>
          <p className="max-w-xl text-primary-foreground/85">
            Request your appointment online in minutes. A 30% deposit secures your booking once we confirm your time.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/book" className={cn(buttonVariants({ variant: 'secondary' }), 'h-12 rounded-full px-7 text-base')}>
              Book appointment
            </Link>
          </div>
          <SocialLinks settings={settings} light />
        </div>
      </section>
    </>
  )
}
