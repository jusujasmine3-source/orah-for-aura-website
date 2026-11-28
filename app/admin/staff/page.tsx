import { createClient } from '@/lib/supabase/server'
import { saveStaff } from '@/app/actions/admin'
import { Field, PageTitle, Panel } from '@/components/admin/ui'
import { Button } from '@/components/ui/button'
import { DAY_NAMES } from '@/lib/salon'

type Schedule = { day_of_week: number; start_time: string; end_time: string; is_available: boolean }
type Member = { id?: string; name?: string; bio?: string; photo_url?: string | null; specialities?: string[]; is_active?: boolean; staff_schedules?: Schedule[] }

function StaffForm({ member }: { member: Member }) {
  const byDay = new Map((member.staff_schedules ?? []).map((sch) => [sch.day_of_week, sch]))
  return (
    <form action={saveStaff} className="flex flex-col gap-4">
      {member.id && <input type="hidden" name="id" value={member.id} />}
      <div className="grid gap-3 md:grid-cols-2">
        <Field label="Name"><input name="name" required defaultValue={member.name} className="field h-10" /></Field>
        <Field label="Specialities (comma separated)"><input name="specialities" defaultValue={member.specialities?.join(', ')} className="field h-10" /></Field>
        <Field label="Bio" className="md:col-span-2"><textarea name="bio" rows={2} defaultValue={member.bio} className="field py-2" /></Field>
        <Field label="Photo URL (optional)"><input name="photo_url" type="url" defaultValue={member.photo_url ?? ''} className="field h-10" /></Field>
        <label className="flex items-center gap-2 self-end text-sm">
          <input type="checkbox" name="is_active" defaultChecked={member.is_active ?? true} className="size-4 accent-primary" />
          Active & bookable
        </label>
      </div>
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-medium">Weekly availability</legend>
        {DAY_NAMES.map((day, d) => {
          const sch = byDay.get(d)
          return (
            <div key={day} className="grid grid-cols-[120px_1fr_1fr] items-center gap-2 text-sm">
              <label className="flex items-center gap-2">
                <input type="checkbox" name={`day_${d}`} defaultChecked={sch ? sch.is_available : d !== 0} className="size-4 accent-primary" />
                {day}
              </label>
              <input type="time" name={`start_${d}`} aria-label={`${day} start`} defaultValue={sch?.start_time.slice(0, 5) ?? '09:00'} className="field h-9" />
              <input type="time" name={`end_${d}`} aria-label={`${day} end`} defaultValue={sch?.end_time.slice(0, 5) ?? '21:00'} className="field h-9" />
            </div>
          )
        })}
      </fieldset>
      <div className="flex justify-end">
        <Button type="submit" className="rounded-full">{member.id ? 'Save changes' : 'Add staff member'}</Button>
      </div>
    </form>
  )
}

export default async function StaffAdmin() {
  const supabase = await createClient()
  const { data } = await supabase.from('staff').select('*, staff_schedules(day_of_week, start_time, end_time, is_available)').order('sort_order')

  return (
    <div className="flex flex-col gap-6">
      <PageTitle title="Staff" description="Manage stylists, their specialities and working hours." />
      <Panel>
        <details>
          <summary className="cursor-pointer text-lg font-medium">Add a staff member</summary>
          <div className="mt-4"><StaffForm member={{}} /></div>
        </details>
      </Panel>
      {data?.map((m) => (
        <Panel key={m.id}>
          <details>
            <summary className="cursor-pointer">
              <span className="font-medium">{m.name}</span>
              <span className="ml-2 text-sm text-muted-foreground">{(m.specialities as string[]).join(', ')}</span>
              {!m.is_active && <span className="ml-2 rounded-full bg-muted px-2 py-0.5 text-xs">Inactive</span>}
            </summary>
            <div className="mt-4"><StaffForm member={m as Member} /></div>
          </details>
        </Panel>
      ))}
    </div>
  )
}
