import { createClient } from '@/lib/supabase/server'
import { saveSettings } from '@/app/actions/admin'
import { Field, PageTitle, Panel } from '@/components/admin/ui'
import { Button } from '@/components/ui/button'
import { DAY_NAMES } from '@/lib/salon'

export default async function SettingsAdmin() {
  const supabase = await createClient()
  const [{ data: st }, { data: hours }] = await Promise.all([
    supabase.from('site_settings').select('*').eq('id', 1).maybeSingle(),
    supabase.from('business_hours').select('*').order('day_of_week'),
  ])
  const byDay = new Map((hours ?? []).map((h) => [h.day_of_week, h]))

  return (
    <form action={saveSettings} className="flex flex-col gap-6">
      <PageTitle title="Settings" description="Social links, deposits, payment details and opening hours.">
        <Button type="submit" className="rounded-full">Save settings</Button>
      </PageTitle>
      <Panel className="grid gap-3 md:grid-cols-3">
        <h2 className="text-xl font-medium md:col-span-3">Social media</h2>
        <Field label="Instagram URL"><input name="instagram_url" type="url" defaultValue={st?.instagram_url ?? ''} className="field h-10" /></Field>
        <Field label="TikTok URL"><input name="tiktok_url" type="url" defaultValue={st?.tiktok_url ?? ''} className="field h-10" /></Field>
        <Field label="Facebook URL"><input name="facebook_url" type="url" defaultValue={st?.facebook_url ?? ''} className="field h-10" /></Field>
      </Panel>
      <Panel className="grid gap-3 md:grid-cols-2">
        <h2 className="text-xl font-medium md:col-span-2">Deposits & payment details</h2>
        <Field label="Deposit (% of service price)"><input name="deposit_percent" type="number" min="0" max="100" defaultValue={st?.deposit_percent ?? 30} className="field h-10" /></Field>
        <Field label="Orange Money number"><input name="orange_money_number" defaultValue={st?.orange_money_number ?? ''} className="field h-10" /></Field>
        <Field label="Afrimoney number"><input name="afrimoney_number" defaultValue={st?.afrimoney_number ?? ''} className="field h-10" /></Field>
        <Field label="Bank transfer details"><textarea name="bank_details" rows={2} defaultValue={st?.bank_details ?? ''} className="field py-2" /></Field>
        <p className="text-xs text-muted-foreground md:col-span-2">These details are shown to customers after they book so they can pay their deposit.</p>
      </Panel>
      <Panel className="flex flex-col gap-2">
        <h2 className="mb-2 text-xl font-medium">Opening hours</h2>
        {DAY_NAMES.map((day, d) => {
          const h = byDay.get(d)
          return (
            <div key={day} className="grid grid-cols-[110px_1fr_1fr_auto] items-center gap-2 text-sm">
              <span>{day}</span>
              <input type="time" name={`open_${d}`} aria-label={`${day} opens`} defaultValue={h?.open_time.slice(0, 5) ?? '09:00'} className="field h-9" />
              <input type="time" name={`close_${d}`} aria-label={`${day} closes`} defaultValue={h?.close_time.slice(0, 5) ?? '21:00'} className="field h-9" />
              <label className="flex items-center gap-1.5">
                <input type="checkbox" name={`closed_${d}`} defaultChecked={h?.is_closed ?? d === 0} className="size-4 accent-primary" />
                Closed
              </label>
            </div>
          )
        })}
      </Panel>
    </form>
  )
}
