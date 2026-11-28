'use server'

import { createClient, createServiceClient } from '@/lib/supabase/server'
import { getAvailableSlots, isValidDate, toUtc, type Slot } from '@/lib/availability'
import { SALON, formatDateTime, formatMoney, whatsappLink } from '@/lib/salon'

export type ActionResult = { ok?: boolean; error?: string }

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const str = (v: FormDataEntryValue | null, max = 500) => (typeof v === 'string' ? v.trim().slice(0, max) : '')

export async function submitReview(_prev: ActionResult | null, formData: FormData): Promise<ActionResult> {
  const name = str(formData.get('name'), 80)
  const comment = str(formData.get('comment'), 1000)
  const rating = Number(formData.get('rating'))
  if (!name || !comment) return { error: 'Please add your name and feedback.' }
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return { error: 'Please choose a rating from 1 to 5.' }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  const { error } = await supabase.from('reviews').insert({ name, comment, rating, user_id: user?.id ?? null })
  if (error) return { error: 'We could not submit your review. Please try again.' }
  return { ok: true }
}

export async function fetchSlots(input: { serviceId: string; staffId: string | null; date: string }): Promise<{
  slots: Slot[]
  closed: boolean
}> {
  if (!UUID_RE.test(input.serviceId) || (input.staffId && !UUID_RE.test(input.staffId)) || !isValidDate(input.date)) {
    return { slots: [], closed: true }
  }
  const { slots, closed } = await getAvailableSlots(createServiceClient(), input)
  return { slots, closed }
}

export type BookingResult = {
  ok?: boolean
  error?: string
  reference?: string
  summary?: string
  whatsappUrl?: string
  special?: boolean
}

const MAX_IMAGES = 3
const MAX_IMAGE_BYTES = 5 * 1024 * 1024
const IMAGE_TYPES: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }

export async function createBooking(_prev: BookingResult | null, formData: FormData): Promise<BookingResult> {
  const serviceId = str(formData.get('serviceId'), 64)
  const staffRaw = str(formData.get('staffId'), 64)
  const staffId = staffRaw && staffRaw !== 'any' ? staffRaw : null
  const date = str(formData.get('date'), 10)
  const time = str(formData.get('time'), 5)
  const name = str(formData.get('name'), 120)
  const phone = str(formData.get('phone'), 30)
  const email = str(formData.get('email'), 200)
  const notes = str(formData.get('notes'), 1000)
  const currency = formData.get('currency') === 'USD' ? 'USD' : 'SLE'
  const special = formData.get('special') === 'on'
  const specialNote = str(formData.get('specialNote'), 500)

  if (!UUID_RE.test(serviceId)) return { error: 'Please choose a service.' }
  if (staffId && !UUID_RE.test(staffId)) return { error: 'Please choose a stylist.' }
  if (!isValidDate(date) || !/^\d{2}:\d{2}$/.test(time)) return { error: 'Please choose a date and time.' }
  if (!name) return { error: 'Please enter your full name.' }
  if (!/^[+\d][\d\s-]{6,}$/.test(phone)) return { error: 'Please enter a valid phone number.' }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: 'Please enter a valid email address.' }
  if (special && !specialNote) return { error: 'Please tell us why you need a special-hours appointment.' }

  const images = formData.getAll('images').filter((f): f is File => f instanceof File && f.size > 0)
  if (images.length > MAX_IMAGES) return { error: `You can upload up to ${MAX_IMAGES} inspiration photos.` }
  for (const img of images) {
    if (!IMAGE_TYPES[img.type]) return { error: 'Inspiration photos must be JPG, PNG or WebP.' }
    if (img.size > MAX_IMAGE_BYTES) return { error: 'Each inspiration photo must be under 5 MB.' }
  }

  const db = createServiceClient()
  const [{ data: service }, { data: settings }] = await Promise.all([
    db.from('services').select('id, name, price_sle, price_usd, duration_minutes').eq('id', serviceId).eq('is_active', true).maybeSingle(),
    db.from('site_settings').select('deposit_percent').eq('id', 1).maybeSingle(),
  ])
  if (!service) return { error: 'That service is not available.' }

  const start = toUtc(date, time)
  if (Number.isNaN(start.getTime()) || start.getTime() < Date.now() + 60 * 60000) {
    return { error: 'Please choose a time at least one hour from now.' }
  }
  const end = new Date(start.getTime() + service.duration_minutes * 60000)

  let assignedStaff = staffId
  if (!special) {
    const { slots } = await getAvailableSlots(db, { serviceId, staffId, date })
    const slot = slots.find((s) => s.time === time)
    if (!slot) return { error: 'Sorry, that time was just taken. Please choose another slot.' }
    assignedStaff = staffId ?? slot.staffIds[0]
  } else if (staffId) {
    const { data: staffRow } = await db.from('staff').select('id').eq('id', staffId).eq('is_active', true).maybeSingle()
    if (!staffRow) return { error: 'That stylist is not available.' }
  }

  const price = Number(currency === 'USD' ? service.price_usd : service.price_sle)
  const depositPercent = settings?.deposit_percent ?? 30
  const deposit = Math.round(price * depositPercent) / 100

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { data: appt, error } = await db
    .from('appointments')
    .insert({
      user_id: user?.id ?? null,
      service_id: service.id,
      staff_id: assignedStaff,
      customer_name: name,
      customer_email: email || user?.email || null,
      customer_phone: phone,
      start_at: start.toISOString(),
      end_at: end.toISOString(),
      is_special_request: special,
      special_request_note: special ? specialNote : null,
      notes: notes || null,
      currency,
      service_price: price,
      deposit_amount: deposit,
    })
    .select('id, reference')
    .single()

  if (error || !appt) {
    if (error?.code === '23P01') return { error: 'Sorry, that time was just taken. Please choose another slot.' }
    return { error: 'We could not create your booking. Please try again or contact us on WhatsApp.' }
  }

  for (const img of images) {
    const path = `${appt.id}/${crypto.randomUUID()}.${IMAGE_TYPES[img.type]}`
    const { error: upErr } = await db.storage.from('inspiration').upload(path, img, { contentType: img.type })
    if (!upErr) await db.from('appointment_images').insert({ appointment_id: appt.id, storage_path: path })
  }

  const when = formatDateTime(start.toISOString())
  const summary = `${service.name} on ${when}. Price ${formatMoney(price, currency)}, deposit ${formatMoney(deposit, currency)}.`
  const adminMessage = `New booking request ${appt.reference}: ${name} (${phone}) — ${summary}${special ? ` Special request: ${specialNote}` : ''}`

  await db.from('notifications').insert([
    { appointment_id: appt.id, channel: 'whatsapp', type: 'new_booking_admin', recipient: SALON.whatsappIntl, message: adminMessage },
    { appointment_id: appt.id, channel: 'email', type: 'new_booking_admin', recipient: SALON.email, message: adminMessage },
  ])

  return {
    ok: true,
    reference: appt.reference,
    summary,
    special,
    whatsappUrl: whatsappLink(`Hello ORAH for AURA, I just requested booking ${appt.reference}: ${summary}`),
  }
}
