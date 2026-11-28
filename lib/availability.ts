import 'server-only'
import type { SupabaseClient } from '@supabase/supabase-js'

export const ACTIVE_STATUSES = ['pending', 'approved', 'awaiting_deposit', 'confirmed']
const SLOT_STEP_MINUTES = 30

export type Slot = { time: string; staffIds: string[] }

const toMinutes = (t: string) => {
  const [h, m] = t.split(':').map(Number)
  return h * 60 + m
}
const toHHMM = (mins: number) => `${String(Math.floor(mins / 60)).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}`

export function isValidDate(date: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(date) && !Number.isNaN(Date.parse(`${date}T00:00:00Z`))
}

// Freetown is GMT year-round, so salon-local wall time equals UTC.
export function toUtc(date: string, time: string) {
  return new Date(`${date}T${time}:00Z`)
}

export async function getAvailableSlots(
  db: SupabaseClient,
  { serviceId, staffId, date }: { serviceId: string; staffId: string | null; date: string },
): Promise<{ slots: Slot[]; closed: boolean; duration: number }> {
  if (!isValidDate(date)) return { slots: [], closed: true, duration: 0 }
  const dow = new Date(`${date}T00:00:00Z`).getUTCDay()

  const [{ data: service }, { data: hours }, { data: staff }, { data: schedules }] = await Promise.all([
    db.from('services').select('duration_minutes').eq('id', serviceId).eq('is_active', true).maybeSingle(),
    db.from('business_hours').select('open_time, close_time, is_closed').eq('day_of_week', dow).maybeSingle(),
    db.from('staff').select('id').eq('is_active', true),
    db.from('staff_schedules').select('staff_id, start_time, end_time, is_available').eq('day_of_week', dow),
  ])

  if (!service || !hours || hours.is_closed) return { slots: [], closed: true, duration: service?.duration_minutes ?? 0 }
  const duration = service.duration_minutes

  const candidateStaff = (staff ?? [])
    .map((s) => s.id)
    .filter((id) => !staffId || id === staffId)
    .map((id) => ({ id, sched: schedules?.find((x) => x.staff_id === id && x.is_available) }))
    .filter((s) => s.sched)

  const dayStart = toUtc(date, '00:00')
  const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000)
  const { data: appts } = await db
    .from('appointments')
    .select('staff_id, start_at, end_at')
    .in('status', ACTIVE_STATUSES)
    .lt('start_at', dayEnd.toISOString())
    .gt('end_at', dayStart.toISOString())

  const open = toMinutes(hours.open_time)
  const close = toMinutes(hours.close_time)
  const now = Date.now()
  const slots: Slot[] = []

  for (let t = open; t + duration <= close; t += SLOT_STEP_MINUTES) {
    const start = new Date(dayStart.getTime() + t * 60000)
    const end = new Date(start.getTime() + duration * 60000)
    if (start.getTime() <= now + 60 * 60000) continue

    const free = candidateStaff
      .filter(({ id, sched }) => {
        if (t < toMinutes(sched!.start_time) || t + duration > toMinutes(sched!.end_time)) return false
        return !(appts ?? []).some(
          (a) => a.staff_id === id && new Date(a.start_at) < end && new Date(a.end_at) > start,
        )
      })
      .map((s) => s.id)

    if (free.length) slots.push({ time: toHHMM(t), staffIds: free })
  }

  return { slots, closed: false, duration }
}
