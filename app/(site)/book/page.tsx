import type { Metadata } from 'next'
import { getSessionProfile } from '@/lib/supabase/server'
import { PageHero } from '@/components/site/section'
import { BookingForm } from '@/components/booking/booking-form'
import type { Service, Staff } from '@/lib/salon'

export const metadata: Metadata = { title: 'Book an Appointment', description: 'Request your appointment at ORAH for AURA online.' }

export default async function BookPage({ searchParams }: { searchParams: Promise<{ service?: string; staff?: string }> }) {
  const params = await searchParams
  const { supabase, profile } = await getSessionProfile()
  const [{ data: services }, { data: staff }, { data: settings }] = await Promise.all([
    supabase.from('services').select('*').eq('is_active', true).order('sort_order'),
    supabase.from('staff').select('*').eq('is_active', true).order('sort_order'),
    supabase.from('site_settings').select('deposit_percent').eq('id', 1).maybeSingle(),
  ])

  return (
    <>
      <PageHero
        eyebrow="Book"
        title="Request an appointment"
        description={`Choose your service, stylist and time. We'll review your request, then a ${settings?.deposit_percent ?? 30}% deposit confirms your booking.`}
      />
      <div className="mx-auto max-w-4xl px-4 py-12">
        <BookingForm
          services={(services ?? []) as Service[]}
          staff={(staff ?? []) as Staff[]}
          depositPercent={settings?.deposit_percent ?? 30}
          defaults={{
            serviceId: params.service,
            staffId: params.staff,
            name: profile?.full_name ?? '',
            phone: profile?.phone ?? '',
            email: profile?.email ?? '',
          }}
        />
      </div>
    </>
  )
}
