'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { getSessionProfile } from '@/lib/supabase/server'
import { formatDateTime, formatMoney } from '@/lib/salon'

async function requireAdmin() {
  const { supabase, user, profile } = await getSessionProfile()
  if (!user || profile?.role !== 'admin') redirect('/auth/login?next=/admin')
  return { supabase, user }
}

const s = (fd: FormData, k: string, max = 1000) => String(fd.get(k) ?? '').trim().slice(0, max)
const n = (fd: FormData, k: string) => {
  const v = Number(fd.get(k))
  return Number.isFinite(v) ? v : 0
}

const STATUS_FLOW: Record<string, string[]> = {
  pending: ['awaiting_deposit', 'rejected'],
  approved: ['awaiting_deposit', 'confirmed', 'cancelled'],
  awaiting_deposit: ['confirmed', 'cancelled'],
  confirmed: ['completed', 'cancelled'],
  completed: [],
  rejected: [],
  cancelled: [],
}

const STATUS_MESSAGES: Record<string, (ref: string, summary: string, deposit: string) => string> = {
  awaiting_deposit: (ref, summary, deposit) =>
    `Good news! Your ORAH for AURA booking ${ref} (${summary}) is approved. Please pay your deposit of ${deposit} to confirm your slot and reply with your payment reference.`,
  confirmed: (ref, summary) => `Your ORAH for AURA booking ${ref} is confirmed: ${summary}. We look forward to seeing you!`,
  rejected: (ref) => `Sorry, we are unable to accept booking ${ref} at that time. Please contact us to find another slot.`,
  cancelled: (ref) => `Your ORAH for AURA booking ${ref} has been cancelled. Contact us anytime to rebook.`,
  completed: (ref) => `Thank you for visiting ORAH for AURA! We would love your review of booking ${ref}.`,
}

export async function setAppointmentStatus(formData: FormData) {
  const { supabase } = await requireAdmin()
  const id = s(formData, 'id', 64)
  const next = s(formData, 'status', 32)
  const { data: appt } = await supabase
    .from('appointments')
    .select('id, reference, status, start_at, currency, deposit_amount, customer_phone, customer_email, services(name)')
    .eq('id', id)
    .maybeSingle()
  if (!appt || !STATUS_FLOW[appt.status]?.includes(next)) return

  const { error } = await supabase.from('appointments').update({ status: next, updated_at: new Date().toISOString() }).eq('id', id)
  if (error) return

  const service = (appt.services as unknown as { name: string } | null)?.name ?? 'Appointment'
  const message = STATUS_MESSAGES[next]?.(appt.reference, `${service} on ${formatDateTime(appt.start_at)}`, formatMoney(appt.deposit_amount, appt.currency))
  if (message) {
    const rows = [{ appointment_id: id, channel: 'whatsapp', type: `status_${next}`, recipient: appt.customer_phone, message }]
    if (appt.customer_email) rows.push({ appointment_id: id, channel: 'email', type: `status_${next}`, recipient: appt.customer_email, message })
    await supabase.from('notifications').insert(rows)
  }
  revalidatePath('/admin', 'layout')
}

export async function recordPayment(formData: FormData) {
  const { supabase, user } = await requireAdmin()
  const appointment_id = s(formData, 'appointment_id', 64)
  const amount = n(formData, 'amount')
  const method = s(formData, 'method', 32)
  const kind = s(formData, 'kind', 16) || 'deposit'
  const currency = s(formData, 'currency', 3) === 'USD' ? 'USD' : 'SLE'
  if (amount <= 0) return
  const { error } = await supabase.from('payments').insert({
    appointment_id,
    amount,
    currency,
    method,
    kind,
    status: 'successful',
    reference: s(formData, 'reference', 120) || null,
    recorded_by: user.id,
  })
  if (error) return

  if (kind === 'deposit') {
    const { data: appt } = await supabase.from('appointments').select('status').eq('id', appointment_id).maybeSingle()
    if (appt && ['pending', 'approved', 'awaiting_deposit'].includes(appt.status)) {
      const fd = new FormData()
      fd.set('id', appointment_id)
      fd.set('status', appt.status === 'pending' ? 'awaiting_deposit' : 'confirmed')
      await setAppointmentStatus(fd)
      if (appt.status === 'pending') {
        fd.set('status', 'confirmed')
        await setAppointmentStatus(fd)
      }
    }
  }
  revalidatePath('/admin', 'layout')
}

export async function saveService(formData: FormData) {
  const { supabase } = await requireAdmin()
  const id = s(formData, 'id', 64)
  const row = {
    name: s(formData, 'name', 120),
    category: s(formData, 'category', 20),
    description: s(formData, 'description'),
    price_sle: n(formData, 'price_sle'),
    price_usd: n(formData, 'price_usd'),
    duration_minutes: Math.max(15, Math.round(n(formData, 'duration_minutes'))),
    image_url: s(formData, 'image_url', 500) || null,
    is_active: formData.get('is_active') === 'on',
  }
  if (!row.name) return
  if (id) await supabase.from('services').update(row).eq('id', id)
  else await supabase.from('services').insert({ ...row, sort_order: 100 })
  revalidatePath('/', 'layout')
}

export async function deleteService(formData: FormData) {
  const { supabase } = await requireAdmin()
  const id = s(formData, 'id', 64)
  const { error } = await supabase.from('services').delete().eq('id', id)
  // Services with bookings cannot be deleted; hide them instead.
  if (error) await supabase.from('services').update({ is_active: false }).eq('id', id)
  revalidatePath('/', 'layout')
}

export async function saveStaff(formData: FormData) {
  const { supabase } = await requireAdmin()
  const id = s(formData, 'id', 64)
  const row = {
    name: s(formData, 'name', 120),
    bio: s(formData, 'bio'),
    photo_url: s(formData, 'photo_url', 500) || null,
    specialities: s(formData, 'specialities')
      .split(',')
      .map((x) => x.trim())
      .filter(Boolean),
    is_active: formData.get('is_active') === 'on',
  }
  if (!row.name) return
  let staffId = id
  if (id) await supabase.from('staff').update(row).eq('id', id)
  else {
    const { data } = await supabase.from('staff').insert({ ...row, sort_order: 100 }).select('id').single()
    staffId = data?.id ?? ''
  }
  if (staffId) {
    const schedules = [0, 1, 2, 3, 4, 5, 6].map((d) => ({
      staff_id: staffId,
      day_of_week: d,
      start_time: s(formData, `start_${d}`, 5) || '09:00',
      end_time: s(formData, `end_${d}`, 5) || '21:00',
      is_available: formData.get(`day_${d}`) === 'on',
    }))
    await supabase.from('staff_schedules').upsert(schedules, { onConflict: 'staff_id,day_of_week' })
  }
  revalidatePath('/', 'layout')
}

const IMAGE_EXT: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }

export async function addGalleryImage(formData: FormData) {
  const { supabase } = await requireAdmin()
  const file = formData.get('file')
  if (!(file instanceof File) || !IMAGE_EXT[file.type] || file.size > 5 * 1024 * 1024) return
  const path = `gallery/${crypto.randomUUID()}.${IMAGE_EXT[file.type]}`
  const { error } = await supabase.storage.from('media').upload(path, file, { contentType: file.type })
  if (error) return
  const {
    data: { publicUrl },
  } = supabase.storage.from('media').getPublicUrl(path)
  await supabase.from('gallery').insert({ title: s(formData, 'title', 120), category: s(formData, 'category', 20) || 'other', image_url: publicUrl })
  revalidatePath('/', 'layout')
}

export async function deleteGalleryImage(formData: FormData) {
  const { supabase } = await requireAdmin()
  const id = s(formData, 'id', 64)
  const { data } = await supabase.from('gallery').select('image_url').eq('id', id).maybeSingle()
  await supabase.from('gallery').delete().eq('id', id)
  const marker = '/storage/v1/object/public/media/'
  if (data?.image_url.includes(marker)) await supabase.storage.from('media').remove([data.image_url.split(marker)[1]])
  revalidatePath('/', 'layout')
}

export async function moderateReview(formData: FormData) {
  const { supabase } = await requireAdmin()
  const id = s(formData, 'id', 64)
  if (formData.get('action') === 'delete') await supabase.from('reviews').delete().eq('id', id)
  else await supabase.from('reviews').update({ is_approved: formData.get('action') === 'approve' }).eq('id', id)
  revalidatePath('/', 'layout')
}

export async function saveSettings(formData: FormData) {
  const { supabase } = await requireAdmin()
  await supabase
    .from('site_settings')
    .update({
      instagram_url: s(formData, 'instagram_url', 300) || null,
      tiktok_url: s(formData, 'tiktok_url', 300) || null,
      facebook_url: s(formData, 'facebook_url', 300) || null,
      deposit_percent: Math.min(100, Math.max(0, Math.round(n(formData, 'deposit_percent')))),
      orange_money_number: s(formData, 'orange_money_number', 40) || null,
      afrimoney_number: s(formData, 'afrimoney_number', 40) || null,
      bank_details: s(formData, 'bank_details', 500) || null,
    })
    .eq('id', 1)
  const hours = [0, 1, 2, 3, 4, 5, 6].map((d) => ({
    day_of_week: d,
    open_time: s(formData, `open_${d}`, 5) || '09:00',
    close_time: s(formData, `close_${d}`, 5) || '21:00',
    is_closed: formData.get(`closed_${d}`) === 'on',
  }))
  await supabase.from('business_hours').upsert(hours, { onConflict: 'day_of_week' })
  revalidatePath('/', 'layout')
}

export async function savePromotion(formData: FormData) {
  const { supabase } = await requireAdmin()
  const id = s(formData, 'id', 64)
  const row = {
    title: s(formData, 'title', 120),
    description: s(formData, 'description'),
    kind: s(formData, 'kind', 20) || 'seasonal',
    discount_percent: formData.get('discount_percent') ? Math.round(n(formData, 'discount_percent')) : null,
    starts_on: s(formData, 'starts_on', 10) || null,
    ends_on: s(formData, 'ends_on', 10) || null,
    is_active: formData.get('is_active') === 'on',
  }
  if (!row.title) return
  if (id) await supabase.from('promotions').update(row).eq('id', id)
  else await supabase.from('promotions').insert(row)
  revalidatePath('/', 'layout')
}

export async function markNotification(formData: FormData) {
  const { supabase } = await requireAdmin()
  await supabase.from('notifications').update({ status: 'sent' }).eq('id', s(formData, 'id', 64))
  revalidatePath('/admin/notifications')
}
