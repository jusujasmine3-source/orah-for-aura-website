'use client'

import Link from 'next/link'
import { useActionState, useState, useTransition } from 'react'
import { CheckCircle2, MessageCircle } from 'lucide-react'
import { createBooking, fetchSlots, type BookingResult } from '@/app/actions/public'
import { Button, buttonVariants } from '@/components/ui/button'
import { CATEGORY_LABELS, formatDuration, formatMoney, type Service, type Staff } from '@/lib/salon'
import type { Slot } from '@/lib/availability'
import { cn } from '@/lib/utils'

type Defaults = { serviceId?: string; staffId?: string; name: string; phone: string; email: string }

const todayISO = () => new Date().toISOString().slice(0, 10)

function formatSlot(t: string) {
  const [h, m] = t.split(':').map(Number)
  const suffix = h >= 12 ? 'PM' : 'AM'
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${suffix}`
}

export function BookingForm({
  services,
  staff,
  depositPercent,
  defaults,
}: {
  services: Service[]
  staff: Staff[]
  depositPercent: number
  defaults: Defaults
}) {
  const [state, action, submitting] = useActionState<BookingResult | null, FormData>(createBooking, null)
  const [serviceId, setServiceId] = useState(services.some((s) => s.id === defaults.serviceId) ? defaults.serviceId! : '')
  const [staffId, setStaffId] = useState(staff.some((s) => s.id === defaults.staffId) ? defaults.staffId! : 'any')
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [currency, setCurrency] = useState<'SLE' | 'USD'>('SLE')
  const [special, setSpecial] = useState(false)
  const [slots, setSlots] = useState<Slot[] | null>(null)
  const [closed, setClosed] = useState(false)
  const [loadingSlots, startLoading] = useTransition()

  const service = services.find((s) => s.id === serviceId)
  const price = service ? Number(currency === 'USD' ? service.price_usd : service.price_sle) : 0
  const deposit = Math.round(price * depositPercent) / 100

  function loadSlots(next: { serviceId?: string; staffId?: string; date?: string }) {
    const s = next.serviceId ?? serviceId
    const st = next.staffId ?? staffId
    const d = next.date ?? date
    setTime('')
    if (!s || !d) {
      setSlots(null)
      return
    }
    startLoading(async () => {
      const res = await fetchSlots({ serviceId: s, staffId: st === 'any' ? null : st, date: d })
      setSlots(res.slots)
      setClosed(res.closed)
    })
  }

  if (state?.ok) {
    return (
      <div className="flex flex-col items-center gap-5 rounded-3xl border border-border bg-card p-8 text-center md:p-12">
        <CheckCircle2 className="size-12 text-primary" aria-hidden="true" />
        <h2 className="text-4xl font-medium">Request received</h2>
        <p className="text-muted-foreground">
          Your booking reference is <strong className="font-mono text-foreground">{state.reference}</strong>
        </p>
        <p className="max-w-lg leading-relaxed">{state.summary}</p>
        <p className="max-w-lg text-sm leading-relaxed text-muted-foreground">
          {state.special
            ? 'Because this is a special-hours request, our team will review it and contact you to confirm.'
            : 'Our team will review your request shortly. Once approved, we will send deposit payment details to secure your slot.'}
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <a href={state.whatsappUrl} target="_blank" rel="noreferrer" className={cn(buttonVariants(), 'h-11 rounded-full px-6')}>
            <MessageCircle aria-hidden="true" /> Send to us on WhatsApp
          </a>
          <Link href="/account" className={cn(buttonVariants({ variant: 'outline' }), 'h-11 rounded-full px-6')}>
            View my bookings
          </Link>
        </div>
      </div>
    )
  }

  return (
    <form action={action} className="flex flex-col gap-10">
      <Step n={1} title="Choose a service">
        <label htmlFor="serviceId" className="sr-only">Service</label>
        <select
          id="serviceId"
          name="serviceId"
          required
          value={serviceId}
          onChange={(e) => {
            setServiceId(e.target.value)
            loadSlots({ serviceId: e.target.value })
          }}
          className="field h-12 text-base"
        >
          <option value="">Select a service…</option>
          {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
            <optgroup key={key} label={label}>
              {services.filter((s) => s.category === key).map((s) => (
                <option key={s.id} value={s.id}>
                  {`${s.name} — from ${formatMoney(s.price_sle, 'SLE')} (${formatDuration(s.duration_minutes)})`}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
        {service && <p className="text-sm text-muted-foreground">{service.description}</p>}
      </Step>

      <Step n={2} title="Choose your stylist">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4" role="radiogroup" aria-label="Stylist">
          {[{ id: 'any', name: 'Any available', specialities: ['First available stylist'] } as Pick<Staff, 'id' | 'name' | 'specialities'>, ...staff].map((m) => (
            <label
              key={m.id}
              className={cn(
                'flex cursor-pointer flex-col gap-1 rounded-xl border p-4 transition-colors has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/40',
                staffId === m.id ? 'border-primary bg-secondary' : 'border-border bg-card hover:bg-muted',
              )}
            >
              <input
                type="radio"
                name="staffId"
                value={m.id}
                checked={staffId === m.id}
                onChange={() => {
                  setStaffId(m.id)
                  loadSlots({ staffId: m.id })
                }}
                className="sr-only"
              />
              <span className="font-medium">{m.name}</span>
              <span className="text-xs text-muted-foreground">{m.specialities.slice(0, 2).join(', ')}</span>
            </label>
          ))}
        </div>
      </Step>

      <Step n={3} title="Pick a date & time">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5 sm:max-w-xs">
            <label htmlFor="date" className="text-sm font-medium">Date</label>
            <input
              id="date"
              name="date"
              type="date"
              required
              min={todayISO()}
              value={date}
              onChange={(e) => {
                setDate(e.target.value)
                loadSlots({ date: e.target.value })
              }}
              className="field h-11"
            />
          </div>

          <label className="flex items-start gap-3 rounded-xl border border-border bg-muted p-4 text-sm">
            <input
              type="checkbox"
              name="special"
              checked={special}
              onChange={(e) => {
                setSpecial(e.target.checked)
                setTime('')
              }}
              className="mt-0.5 size-4 accent-primary"
            />
            <span>
              <span className="font-medium">I need a time outside normal hours</span>
              <span className="block text-muted-foreground">
                Early mornings, late evenings or Sundays are available by special request and need approval.
              </span>
            </span>
          </label>

          {special ? (
            <div className="grid gap-4 sm:grid-cols-[200px_1fr]">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="time" className="text-sm font-medium">Preferred time</label>
                <input id="time" name="time" type="time" required value={time} onChange={(e) => setTime(e.target.value)} className="field h-11" />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="specialNote" className="text-sm font-medium">Reason for special request</label>
                <input id="specialNote" name="specialNote" required maxLength={500} placeholder="e.g. Wedding on Sunday morning" className="field h-11" />
              </div>
            </div>
          ) : (
            <div aria-live="polite">
              <input type="hidden" name="time" value={time} />
              {!serviceId || !date ? (
                <p className="text-sm text-muted-foreground">Select a service and date to see available times.</p>
              ) : loadingSlots ? (
                <p className="text-sm text-muted-foreground">Checking availability…</p>
              ) : closed ? (
                <p className="text-sm text-muted-foreground">We&apos;re closed on this day. Try another date or make a special request.</p>
              ) : slots && slots.length === 0 ? (
                <p className="text-sm text-muted-foreground">No times left on this day. Please pick another date or stylist.</p>
              ) : (
                <fieldset>
                  <legend className="mb-2 text-sm font-medium">Available times</legend>
                  <div className="flex flex-wrap gap-2">
                    {slots?.map((s) => (
                      <button
                        key={s.time}
                        type="button"
                        aria-pressed={time === s.time}
                        onClick={() => setTime(s.time)}
                        className={cn(
                          'rounded-full border px-4 py-2 text-sm transition-colors',
                          time === s.time ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card hover:bg-secondary',
                        )}
                      >
                        {formatSlot(s.time)}
                      </button>
                    ))}
                  </div>
                </fieldset>
              )}
            </div>
          )}
        </div>
      </Step>

      <Step n={4} title="Your details">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="name" label="Full name" defaultValue={defaults.name} required autoComplete="name" />
          <Field id="phone" label="Phone / WhatsApp" type="tel" defaultValue={defaults.phone} required autoComplete="tel" placeholder="e.g. 074 453 348" />
          <Field id="email" label="Email (optional)" type="email" defaultValue={defaults.email} autoComplete="email" />
          <div className="flex flex-col gap-1.5">
            <label htmlFor="images" className="text-sm font-medium">Inspiration photos (optional, up to 3)</label>
            <input id="images" name="images" type="file" accept="image/jpeg,image/png,image/webp" multiple className="field h-11 py-2 file:mr-3 file:border-0 file:bg-transparent file:text-sm file:font-medium" />
          </div>
          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <label htmlFor="notes" className="text-sm font-medium">Notes (optional)</label>
            <textarea id="notes" name="notes" rows={3} maxLength={1000} placeholder="Length, colour, hair provided, anything we should know…" className="field" />
          </div>
        </div>
      </Step>

      <Step n={5} title="Review & deposit">
        <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5">
          <fieldset className="flex flex-wrap items-center gap-3">
            <legend className="mb-2 text-sm font-medium">Pay in</legend>
            {(['SLE', 'USD'] as const).map((c) => (
              <label key={c} className={cn('cursor-pointer rounded-full border px-4 py-2 text-sm has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/40', currency === c ? 'border-primary bg-primary text-primary-foreground' : 'border-border')}>
                <input type="radio" name="currency" value={c} checked={currency === c} onChange={() => setCurrency(c)} className="sr-only" />
                {c === 'SLE' ? 'Leones (SLE)' : 'US Dollars (USD)'}
              </label>
            ))}
          </fieldset>
          <dl className="grid grid-cols-2 gap-y-2 text-sm">
            <dt className="text-muted-foreground">Service</dt>
            <dd className="text-right">{service?.name ?? '—'}</dd>
            <dt className="text-muted-foreground">Starting price</dt>
            <dd className="text-right">{service ? formatMoney(price, currency) : '—'}</dd>
            <dt className="font-medium">{`Deposit (${depositPercent}%)`}</dt>
            <dd className="text-right font-medium text-primary">{service ? formatMoney(deposit, currency) : '—'}</dd>
          </dl>
          <p className="text-xs leading-relaxed text-muted-foreground">
            No payment is taken now. After we approve your request, we&apos;ll share deposit details for Orange Money,
            Afrimoney, card or bank transfer. Your slot is confirmed once the deposit is received.
          </p>
        </div>
      </Step>

      {state?.error && (
        <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
          {state.error}
        </p>
      )}
      <Button type="submit" disabled={submitting || !serviceId || !date || !time} className="h-12 rounded-full text-base">
        {submitting ? 'Sending request…' : 'Request appointment'}
      </Button>
    </form>
  )
}

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-4" aria-labelledby={`step-${n}`}>
      <h2 id={`step-${n}`} className="flex items-center gap-3 text-2xl font-medium md:text-3xl">
        <span className="flex size-8 items-center justify-center rounded-full bg-primary font-sans text-sm text-primary-foreground">{n}</span>
        {title}
      </h2>
      {children}
    </section>
  )
}

function Field({ id, label, ...props }: { id: string; label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">{label}</label>
      <input id={id} name={id} className="field h-11" {...props} />
    </div>
  )
}
