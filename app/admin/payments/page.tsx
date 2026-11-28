import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Empty, PageTitle, Panel } from '@/components/admin/ui'
import { PAYMENT_METHOD_LABELS, formatDateTime, formatMoney } from '@/lib/salon'

export default async function PaymentsPage() {
  const supabase = await createClient()
  const { data } = await supabase
    .from('payments')
    .select('id, amount, currency, method, kind, status, reference, created_at, appointment_id, appointments(reference, customer_name)')
    .order('created_at', { ascending: false })
    .limit(300)

  const totals: Record<string, number> = {}
  for (const p of data ?? []) {
    if (p.status !== 'successful') continue
    const key = `${p.currency}`
    totals[key] = (totals[key] ?? 0) + (p.kind === 'refund' ? -1 : 1) * Number(p.amount)
  }
  const byMethod: Record<string, number> = {}
  for (const p of data ?? []) if (p.status === 'successful' && p.kind !== 'refund') byMethod[p.method] = (byMethod[p.method] ?? 0) + 1

  return (
    <div>
      <PageTitle title="Payments" description="Deposits, balances and refunds recorded against bookings." />
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <Panel>
          <p className="text-sm text-muted-foreground">Net collected (SLE)</p>
          <p className="mt-2 font-serif text-3xl font-medium">{formatMoney(totals.SLE ?? 0, 'SLE')}</p>
        </Panel>
        <Panel>
          <p className="text-sm text-muted-foreground">Net collected (USD)</p>
          <p className="mt-2 font-serif text-3xl font-medium">{formatMoney(totals.USD ?? 0, 'USD')}</p>
        </Panel>
        <Panel>
          <p className="text-sm text-muted-foreground">By method</p>
          <ul className="mt-2 text-sm">
            {Object.entries(byMethod).map(([m, c]) => <li key={m}>{`${PAYMENT_METHOD_LABELS[m]}: ${c}`}</li>)}
            {!Object.keys(byMethod).length && <li className="text-muted-foreground">No payments yet</li>}
          </ul>
        </Panel>
      </div>
      {!data?.length ? (
        <Empty>No payments recorded yet. Record payments from an appointment page.</Empty>
      ) : (
        <Panel className="overflow-x-auto p-0">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-border text-muted-foreground">
              <tr>
                <th className="p-4 font-medium">Date</th>
                <th className="p-4 font-medium">Booking</th>
                <th className="p-4 font-medium">Type</th>
                <th className="p-4 font-medium">Method</th>
                <th className="p-4 font-medium">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {data.map((p) => {
                const appt = p.appointments as unknown as { reference: string; customer_name: string } | null
                return (
                  <tr key={p.id}>
                    <td className="p-4">{formatDateTime(p.created_at)}</td>
                    <td className="p-4">
                      <Link href={`/admin/appointments/${p.appointment_id}`} className="text-primary hover:underline">{appt?.reference}</Link>
                      <p className="text-xs text-muted-foreground">{appt?.customer_name}</p>
                    </td>
                    <td className="p-4 capitalize">{p.kind}</td>
                    <td className="p-4">{`${PAYMENT_METHOD_LABELS[p.method]}${p.reference ? ` · ${p.reference}` : ''}`}</td>
                    <td className="p-4 font-medium">{`${p.kind === 'refund' ? '−' : ''}${formatMoney(p.amount, p.currency)}`}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </Panel>
      )}
    </div>
  )
}
