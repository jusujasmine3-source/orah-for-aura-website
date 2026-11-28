import { createClient } from '@/lib/supabase/server'
import { markNotification } from '@/app/actions/admin'
import { Empty, PageTitle, Panel } from '@/components/admin/ui'
import { Button } from '@/components/ui/button'
import { formatDateTime } from '@/lib/salon'

function waNumber(phone: string) {
  const digits = phone.replace(/\D/g, '')
  return digits.startsWith('232') ? digits : `232${digits.replace(/^0/, '')}`
}

export default async function NotificationsAdmin() {
  const supabase = await createClient()
  const { data } = await supabase
    .from('notifications')
    .select('id, channel, type, recipient, message, status, created_at')
    .order('status', { ascending: true })
    .order('created_at', { ascending: false })
    .limit(200)

  return (
    <div className="flex flex-col gap-4">
      <PageTitle title="Notifications" description="Customer messages generated when bookings change. Send each with one tap, then mark it sent." />
      {!data?.length && <Empty>No notifications yet.</Empty>}
      {data?.map((nt) => {
        const sendHref =
          nt.channel === 'whatsapp'
            ? `https://wa.me/${waNumber(nt.recipient)}?text=${encodeURIComponent(nt.message)}`
            : `mailto:${nt.recipient}?subject=${encodeURIComponent('Your ORAH for AURA booking')}&body=${encodeURIComponent(nt.message)}`
        return (
          <Panel key={nt.id} className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <span className="font-medium capitalize">{`${nt.channel} → ${nt.recipient}`}</span>
              <span className="text-muted-foreground">{`${nt.status} · ${formatDateTime(nt.created_at)}`}</span>
            </div>
            <p className="text-sm leading-relaxed">{nt.message}</p>
            {nt.status === 'queued' && (
              <div className="flex flex-wrap gap-2">
                <a href={sendHref} target="_blank" rel="noreferrer" className="inline-flex h-8 items-center rounded-full bg-primary px-4 text-sm text-primary-foreground hover:bg-primary/90">
                  {nt.channel === 'whatsapp' ? 'Open WhatsApp' : 'Open email'}
                </a>
                <form action={markNotification}>
                  <input type="hidden" name="id" value={nt.id} />
                  <Button type="submit" size="sm" variant="outline" className="rounded-full">Mark sent</Button>
                </form>
              </div>
            )}
          </Panel>
        )
      })}
    </div>
  )
}
