import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Empty, PageTitle, Panel } from '@/components/admin/ui'
import { StatusBadge } from '@/components/status-badge'
import { STATUS_LABELS, formatDateTime, formatMoney } from '@/lib/salon'
import { cn } from '@/lib/utils'

export default async function AppointmentsPage({ searchParams }: { searchParams: Promise<{ status?: string; when?: string }> }) {
  const { status, when = 'upcoming' } = await searchParams
  const supabase = await createClient()
  let query = supabase
    .from('appointments')
    .select('id, reference, customer_name, customer_phone, start_at, status, currency, service_price, is_special_request, services(name), staff(name)')
    .limit(200)
  if (status && STATUS_LABELS[status]) query = query.eq('status', status)
  const nowIso = new Date().toISOString()
  query = when === 'past' ? query.lt('start_at', nowIso).order('start_at', { ascending: false }) : query.gte('start_at', nowIso).order('start_at')
  const { data } = await query

  const href = (p: Record<string, string | undefined>) => {
    const sp = new URLSearchParams()
    const merged = { status, when, ...p }
    for (const [k, v] of Object.entries(merged)) if (v) sp.set(k, v)
    return `/admin/appointments?${sp}`
  }
  const chip = (active: boolean) =>
    cn('rounded-full border px-3 py-1 text-sm', active ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card hover:bg-muted')

  return (
    <div>
      <PageTitle title="Appointments" description="Review requests, approve, confirm and complete bookings." />
      <div className="mb-3 flex flex-wrap gap-2">
        <Link href={href({ when: 'upcoming' })} className={chip(when !== 'past')}>Upcoming</Link>
        <Link href={href({ when: 'past' })} className={chip(when === 'past')}>Past</Link>
      </div>
      <div className="mb-6 flex flex-wrap gap-2">
        <Link href={href({ status: undefined })} className={chip(!status)}>All</Link>
        {Object.entries(STATUS_LABELS).map(([k, v]) => (
          <Link key={k} href={href({ status: k })} className={chip(status === k)}>{v}</Link>
        ))}
      </div>
      {!data?.length ? (
        <Empty>No appointments match these filters.</Empty>
      ) : (
        <Panel className="overflow-x-auto p-0">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-border text-muted-foreground">
              <tr>
                <th className="p-4 font-medium">When</th>
                <th className="p-4 font-medium">Customer</th>
                <th className="p-4 font-medium">Service</th>
                <th className="p-4 font-medium">Stylist</th>
                <th className="p-4 font-medium">Price</th>
                <th className="p-4 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {data.map((a) => (
                <tr key={a.id} className="hover:bg-muted">
                  <td className="p-4">
                    <Link href={`/admin/appointments/${a.id}`} className="font-medium text-primary hover:underline">{formatDateTime(a.start_at)}</Link>
                    <p className="text-xs text-muted-foreground">{a.reference}</p>
                  </td>
                  <td className="p-4">
                    {a.customer_name}
                    <p className="text-xs text-muted-foreground">{a.customer_phone}</p>
                  </td>
                  <td className="p-4">
                    {(a.services as unknown as { name: string } | null)?.name}
                    {a.is_special_request && <p className="text-xs text-primary">Special request</p>}
                  </td>
                  <td className="p-4">{(a.staff as unknown as { name: string } | null)?.name ?? 'Any'}</td>
                  <td className="p-4">{formatMoney(a.service_price, a.currency)}</td>
                  <td className="p-4"><StatusBadge status={a.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>
      )}
    </div>
  )
}
