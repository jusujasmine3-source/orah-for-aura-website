import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import { PageHero } from '@/components/site/section'
import { ServiceCard } from '@/components/site/service-card'
import { CATEGORY_LABELS, type Service } from '@/lib/salon'

export const metadata: Metadata = { title: 'Services & Prices', description: 'Braiding, wig services, hair care, colouring, cuts and more — with prices in SLE and USD.' }

export default async function ServicesPage() {
  const supabase = await createClient()
  const { data } = await supabase.from('services').select('*').eq('is_active', true).order('sort_order')
  const services = (data ?? []) as Service[]

  return (
    <>
      <PageHero
        eyebrow="Services"
        title="Services & starting prices"
        description="Prices shown are starting prices in Leones and US dollars. Final pricing may vary with length, size and hair provided."
      />
      <div className="mx-auto flex max-w-6xl flex-col gap-16 px-4 py-14">
        <nav aria-label="Service categories" className="flex flex-wrap gap-2">
          {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
            <a key={key} href={`#${key}`} className="rounded-full border border-border px-4 py-2 text-sm hover:bg-secondary">
              {label}
            </a>
          ))}
        </nav>
        {Object.entries(CATEGORY_LABELS).map(([key, label]) => {
          const items = services.filter((s) => s.category === key)
          if (!items.length) return null
          return (
            <section key={key} id={key} aria-labelledby={`${key}-title`} className="scroll-mt-28">
              <h2 id={`${key}-title`} className="mb-6 text-4xl font-medium">{label}</h2>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((s) => <ServiceCard key={s.id} service={s} />)}
              </div>
            </section>
          )
        })}
      </div>
    </>
  )
}
