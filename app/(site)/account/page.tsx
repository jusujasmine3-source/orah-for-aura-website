import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getSessionProfile } from '@/lib/supabase/server'
import { cancelMyAppointment, signOut } from '@/app/actions/account'
import { ProfileForm } from '@/components/account/profile-form'
import { StatusBadge } from '@/components/status-badge'
import { buttonVariants, Button } from '@/components/ui/button'
import { formatDateTime, formatMoney, whatsappLink } from '@/lib/salon'
import { cn } from '@/lib/utils'

export const metadata: Metadata = { title: 'My account' }

export default async function AccountPage() {
  const { supabase, user, profile } = await getSessionProfile()
  if (!user) redirect('/auth/login?next=/account')

  const { data: appts } = await supabase
    .from('appointments')
    .select('id, reference, start_at, status, currency, service_price, deposit_amount, is_special_request, services(name), staff(name)')
    .eq('user_id', user.id)
    .order('start_at', { ascending: false })

  return (
    <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 lg:grid-cols-[1fr_340px]">
      <section aria-labelledby="bookings-title" className="flex flex-col gap-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm text-muted-foreground">{`Hello, ${profile?.full_name || user.email}`}</p>
            <h1 id="bookings-title" className="text-4xl font-medium md:text-5xl">My bookings</h1>
          </div>
          <Link href="/book" className={cn(buttonVariants(), 'h-10 rounded-full px-5')}>New booking</Link>
        </div>
        {!appts?.length && (
          <p className="rounded-2xl border border-dashed border-border p-8 text-center text-muted-foreground">
            You have no bookings yet. Bookings made while signed in appear here.
          </p>
        )}
        <ul className="flex flex-col gap-4">
          {appts?.map((a) => {
            const service = (a.services as unknown as { name: string } | null)?.name
            const stylist = (a.staff as unknown as { name: string } | null)?.name
            const cancellable = ['pending', 'approved', 'awaiting_deposit'].includes(a.status) && new Date(a.start_at) > new Date()
            return (
              <li key={a.id} className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-2xl font-medium">{service}</h2>
                  <StatusBadge status={a.status} />
                </div>
                <p className="text-sm">{formatDateTime(a.start_at)}{stylist ? ` · with ${stylist}` : ''}</p>
                <p className="text-sm text-muted-foreground">
                  {`Ref ${a.reference} · ${formatMoney(a.service_price, a.currency)} · Deposit ${formatMoney(a.deposit_amount, a.currency)}`}
                </p>
                {a.status === 'awaiting_deposit' && (
                  <p className="rounded-lg bg-secondary p-3 text-sm">
                    Your booking is approved. Please pay your deposit and send the payment reference to us on WhatsApp to confirm.
                  </p>
                )}
                <div className="flex flex-wrap gap-2">
                  <a href={whatsappLink(`Hello, about my booking ${a.reference}`)} target="_blank" rel="noreferrer" className={cn(buttonVariants({ variant: 'outline', size: 'sm' }), 'rounded-full')}>
                    Message us
                  </a>
                  {cancellable && (
                    <form action={cancelMyAppointment}>
                      <input type="hidden" name="id" value={a.id} />
                      <Button type="submit" variant="ghost" size="sm" className="rounded-full text-destructive">Cancel booking</Button>
                    </form>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      </section>
      <aside className="flex h-fit flex-col gap-6 rounded-2xl bg-muted p-6">
        <h2 className="text-2xl font-medium">My details</h2>
        <ProfileForm fullName={profile?.full_name ?? ''} phone={profile?.phone ?? ''} email={user.email ?? ''} />
        <form action={signOut}>
          <Button type="submit" variant="outline" className="w-full rounded-full">Sign out</Button>
        </form>
      </aside>
    </div>
  )
}
