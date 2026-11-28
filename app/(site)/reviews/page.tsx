import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import { PageHero, Stars } from '@/components/site/section'
import { ReviewForm } from '@/components/site/review-form'

export const metadata: Metadata = { title: 'Reviews', description: 'Read what clients say about ORAH for AURA, and share your own experience.' }

export default async function ReviewsPage() {
  const supabase = await createClient()
  const { data: reviews } = await supabase
    .from('reviews')
    .select('id, name, rating, comment, created_at')
    .eq('is_approved', true)
    .order('created_at', { ascending: false })

  const avg = reviews?.length ? reviews.reduce((a, r) => a + r.rating, 0) / reviews.length : 0

  return (
    <>
      <PageHero eyebrow="Reviews" title="What our clients say" />
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 lg:grid-cols-[1fr_380px]">
        <section aria-labelledby="reviews-title" className="flex flex-col gap-5">
          <div className="flex items-center gap-3">
            <h2 id="reviews-title" className="text-3xl font-medium">{avg ? avg.toFixed(1) : '–'}</h2>
            <Stars rating={Math.round(avg)} />
            <span className="text-sm text-muted-foreground">{`${reviews?.length ?? 0} reviews`}</span>
          </div>
          {reviews?.map((r) => (
            <figure key={r.id} className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-6">
              <div className="flex items-center justify-between gap-3">
                <figcaption className="font-medium">{r.name}</figcaption>
                <Stars rating={r.rating} />
              </div>
              <blockquote className="leading-relaxed text-muted-foreground">{r.comment}</blockquote>
            </figure>
          ))}
        </section>
        <aside className="h-fit rounded-2xl bg-muted p-6 lg:sticky lg:top-28">
          <h2 className="text-2xl font-medium">Leave a review</h2>
          <p className="mb-5 mt-1 text-sm text-muted-foreground">Reviews appear after they are approved by our team.</p>
          <ReviewForm />
        </aside>
      </div>
    </>
  )
}
