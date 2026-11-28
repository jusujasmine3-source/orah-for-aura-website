import { createClient } from '@/lib/supabase/server'
import { deleteService, saveService } from '@/app/actions/admin'
import { Field, PageTitle, Panel } from '@/components/admin/ui'
import { Button } from '@/components/ui/button'
import { CATEGORY_LABELS, formatDuration, formatMoney } from '@/lib/salon'

type Row = {
  id?: string
  name?: string
  category?: string
  description?: string
  price_sle?: number
  price_usd?: number
  duration_minutes?: number
  image_url?: string | null
  is_active?: boolean
}

function ServiceForm({ service }: { service: Row }) {
  return (
    <form action={saveService} className="grid gap-3 md:grid-cols-2">
      {service.id && <input type="hidden" name="id" value={service.id} />}
      <Field label="Name"><input name="name" required defaultValue={service.name} className="field h-10" /></Field>
      <Field label="Category">
        <select name="category" defaultValue={service.category ?? 'braiding'} className="field h-10">
          {Object.entries(CATEGORY_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </Field>
      <Field label="Description" className="md:col-span-2">
        <textarea name="description" rows={2} defaultValue={service.description} className="field py-2" />
      </Field>
      <Field label="Price (SLE)"><input name="price_sle" type="number" min="0" step="0.01" required defaultValue={service.price_sle} className="field h-10" /></Field>
      <Field label="Price (USD)"><input name="price_usd" type="number" min="0" step="0.01" required defaultValue={service.price_usd} className="field h-10" /></Field>
      <Field label="Duration (minutes)"><input name="duration_minutes" type="number" min="15" step="15" required defaultValue={service.duration_minutes ?? 120} className="field h-10" /></Field>
      <Field label="Image URL (optional)"><input name="image_url" type="url" defaultValue={service.image_url ?? ''} className="field h-10" /></Field>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="is_active" defaultChecked={service.is_active ?? true} className="size-4 accent-primary" />
        Visible on website
      </label>
      <div className="flex justify-end md:col-span-2">
        <Button type="submit" className="rounded-full">{service.id ? 'Save changes' : 'Add service'}</Button>
      </div>
    </form>
  )
}

export default async function ServicesAdmin() {
  const supabase = await createClient()
  const { data } = await supabase.from('services').select('*').order('sort_order')

  return (
    <div className="flex flex-col gap-6">
      <PageTitle title="Services" description="Add, edit or hide services and their prices." />
      <Panel>
        <details>
          <summary className="cursor-pointer text-lg font-medium">Add a new service</summary>
          <div className="mt-4"><ServiceForm service={{}} /></div>
        </details>
      </Panel>
      <div className="flex flex-col gap-3">
        {data?.map((sv) => (
          <Panel key={sv.id}>
            <details>
              <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-2">
                <span>
                  <span className="font-medium">{sv.name}</span>
                  <span className="ml-2 text-sm text-muted-foreground">{`${CATEGORY_LABELS[sv.category]} · ${formatDuration(sv.duration_minutes)}`}</span>
                  {!sv.is_active && <span className="ml-2 rounded-full bg-muted px-2 py-0.5 text-xs">Hidden</span>}
                </span>
                <span className="text-sm">{`${formatMoney(sv.price_sle, 'SLE')} / ${formatMoney(sv.price_usd, 'USD')}`}</span>
              </summary>
              <div className="mt-4 flex flex-col gap-3">
                <ServiceForm service={sv} />
                <form action={deleteService} className="flex justify-end">
                  <input type="hidden" name="id" value={sv.id} />
                  <Button type="submit" variant="ghost" size="sm" className="text-destructive">Delete service</Button>
                </form>
              </div>
            </details>
          </Panel>
        ))}
      </div>
    </div>
  )
}
