import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Empty, PageTitle, Panel } from '@/components/admin/ui'
import { StatusBadge } from '@/components/status-badge'
import { formatDateTime, formatMoney } from '@/lib/salon'

export default async function AdminOverview() {
  const supabase = await createClient()
  const now = new Date()
  const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString()
  const endToday = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).toISOString()
  const startMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString()

  const [today, pending, awaiting, payments, upcoming] = await Promise.all([
    supabase.from('appointments').select('id', { count: 'exact', head: true }).gte('start_at', startToday).lt('start_at', endToday).in('status', ['confirmed', 'awaiting_deposit', 'approved']),
    supabase.from('appointments').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
    supabase.from('appointments').select('id', { count: 'exact', head: true }).eq('status', 'awaiting_deposit'),
    supabase.from('payments').select('amount, currency, kind').eq('status', 'successful').gte('created_at', startMonth),
    supabase
      .from('appointments')
      .select('id, reference, customer_name, start_at, status, services(name), staff(name)')
      .gte('start_at', now.toISOString())
      .in('status', ['pending', 'awaiting_deposit', 'approved', 'confirmed'])
      .order('start_at')
      .limit(8),
  ])

  const revenue = { SLE: 0, USD: 0 } as Record<string, number>
  for (const p of payments.data ?? []) revenue[p.currency] += (p.kind === 'refund' ? -1 : 1) * Number(p.amount)

  const stats = [
    { label: "Today's appointments", value: String(today.count ?? 0) },
    { label: 'Pending review', value: String(pending.count ?? 0), href: '/admin/appointments?status=pending' },
    { label: 'Awaiting deposit', value: String(awaiting.count ?? 0), href: '/admin/appointments?status=awaiting_deposit' },
    { label: 'Revenue this month', value: `${formatMoney(revenue.SLE, 'SLE')}${revenue.USD ? ` + ${formatMoney(revenue.USD, 'USD')}` : ''}` },
  ]

  return (
    <div>
      <PageTitle title="Overview" description="A snapshot of your salon today." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((st) => {
          const body = (
            <Panel className="h-full">
              <p className="text-sm text-muted-foreground">{st.label}</p>
              <p className="mt-2 font-serif text-3xl font-medium">{st.value}</p>
            </Panel>
          )
          return st.href ? <Link key={st.label} href={st.href} className="rounded-2xl hover:opacity-90">{body}</Link> : <div key={st.label}>{body}</div>
        })}
      </div>
      <h2 className="mb-3 mt-10 text-2xl font-medium">Upcoming</h2>
      {!upcoming.data?.length ? (
        <Empty>No upcoming appointments.</Empty>
      ) : (
        <Panel className="p-0">
          <ul className="divide-y divide-border">
            {upcoming.data.map((a) => (
              <li key={a.id}>
                <Link href={`/admin/appointments/${a.id}`} className="flex flex-wrap items-center justify-between gap-3 p-4 hover:bg-muted">
                  <div>
                    <p className="font-medium">{`${a.customer_name} · ${(a.services as unknown as { name: string } | null)?.name ?? ''}`}</p>
                    <p className="text-sm text-muted-foreground">
                      {formatDateTime(a.start_at)}
                      {(a.staff as unknown as { name: string } | null)?.name ? ` · ${(a.staff as unknown as { name: string }).name}` : ''}
                    </p>
                  </div>
                  <StatusBadge status={a.status} />
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
      )}
    </div>
  )
}
