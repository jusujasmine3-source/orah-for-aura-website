import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { PageHero } from '@/components/site/section'
import { GALLERY_LABELS } from '@/lib/salon'
import { cn } from '@/lib/utils'

export const metadata: Metadata = { title: 'Gallery', description: 'Braids, wig installs, transformations and treatments by ORAH for AURA.' }

export default async function GalleryPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const { category } = await searchParams
  const active = category && category in GALLERY_LABELS ? category : undefined
  const supabase = await createClient()
  let query = supabase.from('gallery').select('id, title, category, image_url').order('created_at', { ascending: false })
  if (active) query = query.eq('category', active)
  const { data: items } = await query

  return (
    <>
      <PageHero eyebrow="Gallery" title="Our work" description="A look at recent styles from our chairs." />
      <div className="mx-auto max-w-6xl px-4 py-12">
        <nav aria-label="Filter gallery" className="mb-8 flex flex-wrap gap-2">
          <FilterLink href="/gallery" active={!active} label="All" />
          {Object.entries(GALLERY_LABELS).map(([key, label]) => (
            <FilterLink key={key} href={`/gallery?category=${key}`} active={active === key} label={label} />
          ))}
        </nav>
        {items?.length ? (
          <ul className="columns-2 gap-4 md:columns-3">
            {items.map((g) => (
              <li key={g.id} className="mb-4 break-inside-avoid">
                <figure className="overflow-hidden rounded-2xl bg-muted">
                  <Image src={g.image_url} alt={g.title || 'Hairstyle'} width={600} height={750} className="h-auto w-full object-cover" />
                  {g.title && <figcaption className="px-3 py-2 text-sm text-muted-foreground">{g.title}</figcaption>}
                </figure>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-muted-foreground">No photos in this category yet.</p>
        )}
      </div>
    </>
  )
}

function FilterLink({ href, active, label }: { href: string; active: boolean; label: string }) {
  return (
    <Link
      href={href}
      aria-current={active ? 'page' : undefined}
      className={cn('rounded-full border px-4 py-2 text-sm', active ? 'border-primary bg-primary text-primary-foreground' : 'border-border hover:bg-secondary')}
    >
      {label}
    </Link>
  )
}
