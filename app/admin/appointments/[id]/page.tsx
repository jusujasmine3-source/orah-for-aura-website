import Link from 'next/link'
import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { recordPayment, setAppointmentStatus } from '@/app/actions/admin'
import { Field, PageTitle, Panel } from '@/components/admin/ui'
import { StatusBadge } from '@/components/status-badge'
import { Button } from '@/components/ui/button'
import { PAYMENT_METHOD_LABELS, formatDateTime, formatDuration, formatMoney } from '@/lib/salon'

const ACTIONS: Record<string, { status: string; label: string; variant?: 'outline' | 'destructive' }[]> = {
  pending: [
    { status: 'awaiting_deposit', label: 'Approve & request deposit' },
    { status: 'rejected', label: 'Reject', variant: 'destructive' },
  ],
  approved: [
    { status: 'awaiting_deposit', label: 'Request deposit' },
    { status: 'confirmed', label: 'Confirm' },
    { status: 'cancelled', label: 'Cancel', variant: 'destructive' },
  ],
  awaiting_deposit: [
    { status: 'confirmed', label: 'Mark confirmed' },
    { status: 'cancelled', label: 'Cancel', variant: 'destructive' },
  ],
  confirmed: [
    { status: 'completed', label: 'Mark completed' },
    { status: 'cancelled', label: 'Cancel', variant: 'destructive' },
  ],
}

function toWhatsapp(phone: string) {
  const digits = phone.replace(/\D/g, '')
  if (digits.startsWith('232')) return digits
  return `232${digits.replace(/^0/, '')}`
}

export default async function AppointmentDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: a } = await supabase
    .from('appointments')
    .select('*, services(name, duration_minutes), staff(name)')
    .eq('id', id)
    .maybeSingle()
  if (!a) notFound()

  const [{ data: images }, { data: payments }] = await Promise.all([
    supabase.from('appointment_images').select('id, storage_path').eq('appointment_id', id),
    supabase.from('payments').select('id, amount, currency, method, kind, status, reference, created_at').eq('appointment_id', id).order('created_at'),
  ])
  const signed = images?.length
    ? (await supabase.storage.from('inspiration').createSignedUrls(images.map((i) => i.storage_path), 3600)).data ?? []
    : []

  const paid = (payments ?? []).filter((p) => p.status === 'successful').reduce((sum, p) => sum + (p.kind === 'refund' ? -1 : 1) * Number(p.amount), 0)
  const service = a.services as { name: string; duration_minutes: number } | null
  const balance = Math.max(0, Number(a.service_price) - paid)

  return (
    <div className="flex flex-col gap-6">
      <Link href="/admin/appointments" className="text-sm text-muted-foreground hover:text-foreground">{'← All appointments'}</Link>
      <PageTitle title={`${a.customer_name}`} description={`Booking ${a.reference}`}>
        <StatusBadge status={a.status} />
      </PageTitle>

      <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
        <div className="flex flex-col gap-6">
          <Panel>
            <dl className="grid gap-4 text-sm sm:grid-cols-2">
              <div><dt className="text-muted-foreground">Service</dt><dd className="font-medium">{service?.name}{service ? ` (${formatDuration(service.duration_minutes)})` : ''}</dd></div>
              <div><dt className="text-muted-foreground">Date & time</dt><dd className="font-medium">{formatDateTime(a.start_at)}</dd></div>
              <div><dt className="text-muted-foreground">Stylist</dt><dd className="font-medium">{(a.staff as { name: string } | null)?.name ?? 'Any available'}</dd></div>
              <div><dt className="text-muted-foreground">Phone</dt><dd className="font-medium">{a.customer_phone}</dd></div>
              <div><dt className="text-muted-foreground">Email</dt><dd className="font-medium">{a.customer_email ?? '—'}</dd></div>
              <div><dt className="text-muted-foreground">Price / deposit</dt><dd className="font-medium">{`${formatMoney(a.service_price, a.currency)} / ${formatMoney(a.deposit_amount, a.currency)}`}</dd></div>
            </dl>
            {a.is_special_request && (
              <div className="mt-4 rounded-lg bg-secondary p-3 text-sm">
                <p className="font-medium">Special request</p>
                <p>{a.special_request_note}</p>
              </div>
            )}
            {a.notes && <p className="mt-4 text-sm"><span className="text-muted-foreground">Notes: </span>{a.notes}</p>}
          </Panel>

          {signed.length > 0 && (
            <Panel>
              <h2 className="mb-3 text-xl font-medium">Inspiration images</h2>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {signed.map((img) =>
                  img.signedUrl ? (
                    <a key={img.path} href={img.signedUrl} target="_blank" rel="noreferrer">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={img.signedUrl} alt="Customer inspiration" className="aspect-square w-full rounded-lg object-cover" />
                    </a>
                  ) : null,
                )}
              </div>
            </Panel>
          )}

          <Panel>
            <h2 className="mb-3 text-xl font-medium">Payments</h2>
            {payments?.length ? (
              <ul className="mb-4 divide-y divide-border text-sm">
                {payments.map((p) => (
                  <li key={p.id} className="flex flex-wrap justify-between gap-2 py-2">
                    <span>{`${p.kind} · ${PAYMENT_METHOD_LABELS[p.method]}${p.reference ? ` · ${p.reference}` : ''}`}</span>
                    <span className="font-medium">{formatMoney(p.amount, p.currency)}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mb-4 text-sm text-muted-foreground">No payments recorded yet.</p>
            )}
            <p className="mb-4 text-sm">{`Paid ${formatMoney(paid, a.currency)} · Balance ${formatMoney(balance, a.currency)}`}</p>
            <form action={recordPayment} className="grid gap-3 sm:grid-cols-2">
              <input type="hidden" name="appointment_id" value={a.id} />
              <input type="hidden" name="currency" value={a.currency} />
              <Field label={`Amount (${a.currency})`}>
                <input name="amount" type="number" step="0.01" min="0.01" required defaultValue={paid > 0 ? balance : Number(a.deposit_amount)} className="field h-10" />
              </Field>
              <Field label="Type">
                <select name="kind" defaultValue={paid > 0 ? 'balance' : 'deposit'} className="field h-10">
                  <option value="deposit">Deposit</option>
                  <option value="balance">Balance</option>
                  <option value="refund">Refund</option>
                </select>
              </Field>
              <Field label="Method">
                <select name="method" className="field h-10">
                  {Object.entries(PAYMENT_METHOD_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </Field>
              <Field label="Reference">
                <input name="reference" className="field h-10" placeholder="Transaction ID" />
              </Field>
              <Button type="submit" className="rounded-full sm:col-span-2">Record payment</Button>
            </form>
          </Panel>
        </div>

        <div className="flex flex-col gap-6">
          <Panel>
            <h2 className="mb-3 text-xl font-medium">Actions</h2>
            <div className="flex flex-col gap-2">
              {(ACTIONS[a.status] ?? []).map((act) => (
                <form key={act.status} action={setAppointmentStatus}>
                  <input type="hidden" name="id" value={a.id} />
                  <input type="hidden" name="status" value={act.status} />
                  <Button type="submit" variant={act.variant} className="w-full rounded-full">{act.label}</Button>
                </form>
              ))}
              {!ACTIONS[a.status] && <p className="text-sm text-muted-foreground">No further actions for this booking.</p>}
            </div>
          </Panel>
          <Panel>
            <h2 className="mb-3 text-xl font-medium">Contact customer</h2>
            <div className="flex flex-col gap-2 text-sm">
              <a href={`https://wa.me/${toWhatsapp(a.customer_phone)}?text=${encodeURIComponent(`Hello ${a.customer_name}, this is ORAH for AURA about your booking ${a.reference}.`)}`} target="_blank" rel="noreferrer" className="font-medium text-primary hover:underline">
                WhatsApp {a.customer_phone}
              </a>
              <a href={`tel:${a.customer_phone}`} className="text-primary hover:underline">Call</a>
              {a.customer_email && <a href={`mailto:${a.customer_email}?subject=${encodeURIComponent(`Your booking ${a.reference}`)}`} className="text-primary hover:underline">Email</a>}
            </div>
          </Panel>
        </div>
      </div>
    </div>
  )
}
