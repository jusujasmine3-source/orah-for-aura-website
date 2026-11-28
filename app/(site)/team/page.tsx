import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { PageHero } from '@/components/site/section'
import { buttonVariants } from '@/components/ui/button'
import { DAY_NAMES, type Staff } from '@/lib/salon'
import { cn } from '@/lib/utils'

export const metadata: Metadata = { title: 'Our Team', description: 'Meet the stylists at ORAH for AURA.' }

export default async function TeamPage() {
  const supabase = await createClient()
  const [{ data: staff }, { data: schedules }] = await Promise.all([
    supabase.from('staff').select('*').eq('is_active', true).order('sort_order'),
    supabase.from('staff_schedules').select('staff_id, day_of_week, is_available').eq('is_available', true),
  ])

  return (
    <>
      <PageHero eyebrow="Our team" title="Meet your stylists" description="Talented, patient and passionate about healthy, beautiful hair." />
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-14 sm:grid-cols-2 lg:grid-cols-3">
        {(staff as Staff[] | null)?.map((m) => {
          const days = (schedules ?? [])
            .filter((s) => s.staff_id === m.id)
            .map((s) => s.day_of_week)
            .sort()
            .map((d) => DAY_NAMES[d].slice(0, 3))
          return (
            <article key={m.id} className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card">
              <div className="relative aspect-[4/5] bg-secondary">
                {m.photo_url ? (
                  <Image src={m.photo_url} alt={m.name} fill sizes="(min-width: 1024px) 33vw, 50vw" className="object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center font-serif text-7xl italic text-primary/60" aria-hidden="true">
                    {m.name.charAt(0)}
                  </div>
                )}
              </div>
              <div className="flex flex-1 flex-col gap-3 p-5">
                <h2 className="text-3xl font-medium">{m.name}</h2>
                <ul className="flex flex-wrap gap-1.5" aria-label="Specialities">
                  {m.specialities.map((s) => (
                    <li key={s} className="rounded-full bg-secondary px-3 py-1 text-xs text-secondary-foreground">{s}</li>
                  ))}
                </ul>
                <p className="flex-1 text-sm leading-relaxed text-muted-foreground">{m.bio}</p>
                <p className="text-xs text-muted-foreground">
                  <span className="font-medium text-foreground">Available: </span>
                  {days.length ? days.join(', ') : 'By request'}
                </p>
                <Link href={`/book?staff=${m.id}`} className={cn(buttonVariants({ variant: 'outline' }), 'h-10 rounded-full')}>
                  Book with {m.name}
                </Link>
              </div>
            </article>
          )
        })}
      </div>
    </>
  )
}
