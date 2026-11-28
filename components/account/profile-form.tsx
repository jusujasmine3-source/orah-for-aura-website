'use client'

import { useActionState } from 'react'
import { updateProfile } from '@/app/actions/account'
import { Button } from '@/components/ui/button'

export function ProfileForm({ fullName, phone, email }: { fullName: string; phone: string; email: string }) {
  const [state, action, pending] = useActionState(updateProfile, null)
  return (
    <form action={action} className="flex flex-col gap-3">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="full_name" className="text-sm font-medium">Full name</label>
        <input id="full_name" name="full_name" defaultValue={fullName} className="field h-10" />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="phone" className="text-sm font-medium">Phone</label>
        <input id="phone" name="phone" type="tel" defaultValue={phone} className="field h-10" />
      </div>
      <p className="text-xs text-muted-foreground">{email}</p>
      {state?.error && <p role="alert" className="text-sm text-destructive">{state.error}</p>}
      {state?.ok && <p role="status" className="text-sm text-primary">Saved.</p>}
      <Button type="submit" disabled={pending} className="rounded-full">{pending ? 'Saving…' : 'Save details'}</Button>
    </form>
  )
}
