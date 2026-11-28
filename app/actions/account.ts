'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient, createServiceClient } from '@/lib/supabase/server'

export async function updateProfile(_prev: { ok?: boolean; error?: string } | null, formData: FormData) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: 'Please sign in again.' }
  const full_name = String(formData.get('full_name') ?? '').trim().slice(0, 120)
  const phone = String(formData.get('phone') ?? '').trim().slice(0, 30)
  const { error } = await supabase.from('profiles').update({ full_name, phone }).eq('id', user.id)
  if (error) return { error: 'Could not save your details.' }
  revalidatePath('/account')
  return { ok: true }
}

export async function cancelMyAppointment(formData: FormData) {
  const id = String(formData.get('id') ?? '')
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  // Customers have no UPDATE grant on appointments; ownership and status are
  // verified here before the privileged write.
  const { data: appt } = await supabase.from('appointments').select('id, user_id, status, start_at').eq('id', id).maybeSingle()
  if (!appt || appt.user_id !== user.id) return
  if (!['pending', 'approved', 'awaiting_deposit'].includes(appt.status)) return
  if (new Date(appt.start_at).getTime() < Date.now()) return

  await createServiceClient().from('appointments').update({ status: 'cancelled', updated_at: new Date().toISOString() }).eq('id', id).eq('user_id', user.id)
  revalidatePath('/account')
}

export async function signOut() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/')
}
