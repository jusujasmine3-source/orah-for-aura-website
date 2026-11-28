import { createClient } from '@/lib/supabase/server'
import { moderateReview } from '@/app/actions/admin'
import { Empty, PageTitle, Panel } from '@/components/admin/ui'
import { Button } from '@/components/ui/button'
import { formatDateTime } from '@/lib/salon'

export default async function ReviewsAdmin() {
  const supabase = await createClient()
  const { data } = await supabase.from('reviews').select('id, name, rating, comment, is_approved, created_at').order('is_approved').order('created_at', { ascending: false })

  return (
    <div className="flex flex-col gap-4">
      <PageTitle title="Reviews" description="Approve reviews before they appear on the website." />
      {!data?.length && <Empty>No reviews yet.</Empty>}
      {data?.map((r) => (
        <Panel key={r.id} className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-medium">
              {r.name} <span className="text-primary" aria-label={`${r.rating} out of 5 stars`}>{'★'.repeat(r.rating)}</span>
            </p>
            <span className={r.is_approved ? 'text-xs text-primary' : 'text-xs text-muted-foreground'}>
              {r.is_approved ? 'Published' : 'Awaiting approval'} · {formatDateTime(r.created_at)}
            </span>
          </div>
          <p className="text-sm leading-relaxed">{r.comment}</p>
          <div className="flex gap-2">
            {[
              r.is_approved ? { action: 'unpublish', label: 'Unpublish', variant: 'outline' as const } : { action: 'approve', label: 'Approve', variant: 'default' as const },
              { action: 'delete', label: 'Delete', variant: 'ghost' as const },
            ].map((b) => (
              <form key={b.action} action={moderateReview}>
                <input type="hidden" name="id" value={r.id} />
                <input type="hidden" name="action" value={b.action} />
                <Button type="submit" size="sm" variant={b.variant} className={b.action === 'delete' ? 'text-destructive' : 'rounded-full'}>{b.label}</Button>
              </form>
            ))}
          </div>
        </Panel>
      ))}
    </div>
  )
}
