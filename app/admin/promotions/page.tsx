import { createClient } from '@/lib/supabase/server'
import { savePromotion } from '@/app/actions/admin'
import { Field, PageTitle, Panel } from '@/components/admin/ui'
import { Button } from '@/components/ui/button'

const KINDS: Record<string, string> = { seasonal: 'Seasonal', birthday: 'Birthday', package: 'Package', first_time: 'First-time customer' }

type Promo = { id?: string; title?: string; description?: string; kind?: string; discount_percent?: number | null; starts_on?: string | null; ends_on?: string | null; is_active?: boolean }

function PromoForm({ promo }: { promo: Promo }) {
  return (
    <form action={savePromotion} className="grid gap-3 md:grid-cols-2">
      {promo.id && <input type="hidden" name="id" value={promo.id} />}
      <Field label="Title"><input name="title" required defaultValue={promo.title} className="field h-10" /></Field>
      <Field label="Type">
        <select name="kind" defaultValue={promo.kind ?? 'seasonal'} className="field h-10">
          {Object.entries(KINDS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </Field>
      <Field label="Description" className="md:col-span-2"><textarea name="description" rows={2} defaultValue={promo.description} className="field py-2" /></Field>
      <Field label="Discount %"><input name="discount_percent" type="number" min="0" max="100" defaultValue={promo.discount_percent ?? ''} className="field h-10" /></Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Starts"><input name="starts_on" type="date" defaultValue={promo.starts_on ?? ''} className="field h-10" /></Field>
        <Field label="Ends"><input name="ends_on" type="date" defaultValue={promo.ends_on ?? ''} className="field h-10" /></Field>
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="is_active" defaultChecked={promo.is_active ?? false} className="size-4 accent-primary" />
        Show on website
      </label>
      <div className="flex justify-end"><Button type="submit" className="rounded-full">{promo.id ? 'Save' : 'Add promotion'}</Button></div>
    </form>
  )
}

export default async function PromotionsAdmin() {
  const supabase = await createClient()
  const { data } = await supabase.from('promotions').select('*').order('created_at', { ascending: false })
  return (
    <div className="flex flex-col gap-6">
      <PageTitle title="Promotions" description="Seasonal offers, birthday discounts and packages. Active promotions show on the homepage." />
      <Panel>
        <details>
          <summary className="cursor-pointer text-lg font-medium">Add a promotion</summary>
          <div className="mt-4"><PromoForm promo={{}} /></div>
        </details>
      </Panel>
      {data?.map((p) => (
        <Panel key={p.id}>
          <details>
            <summary className="cursor-pointer">
              <span className="font-medium">{p.title}</span>
              <span className="ml-2 text-sm text-muted-foreground">{KINDS[p.kind]}{p.is_active ? ' · Live' : ''}</span>
            </summary>
            <div className="mt-4"><PromoForm promo={p} /></div>
          </details>
        </Panel>
      ))}
    </div>
  )
}
