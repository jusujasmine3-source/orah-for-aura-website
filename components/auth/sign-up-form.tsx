'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'

function signUpErrorMessage(error: unknown): string {
  const { code, status } = (error ?? {}) as { code?: string; status?: number }
  if (code === 'weak_password') return 'Please choose a stronger password (at least 8 characters).'
  if (code === 'over_email_send_rate_limit' || code === 'over_request_rate_limit' || status === 429)
    return 'Too many attempts. Please wait a moment and try again.'
  if (code === 'email_address_invalid') return 'Please enter a valid email address.'
  return 'We could not create your account. Please try again.'
}

export function SignUpForm() {
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const password = String(fd.get('password'))
    if (password !== String(fd.get('confirm'))) {
      setError('Passwords do not match.')
      return
    }
    setLoading(true)
    setError(null)
    const supabase = createClient()
    const { error } = await supabase.auth.signUp({
      email: String(fd.get('email')),
      password,
      options: {
        emailRedirectTo: process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ?? `${window.location.origin}/auth/callback`,
        data: { full_name: String(fd.get('full_name')).trim(), phone: String(fd.get('phone')).trim() },
      },
    })
    if (error) {
      setError(signUpErrorMessage(error))
      setLoading(false)
      return
    }
    router.push('/auth/sign-up-success')
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      {[
        { id: 'full_name', label: 'Full name', type: 'text', auto: 'name' },
        { id: 'phone', label: 'Phone / WhatsApp', type: 'tel', auto: 'tel' },
        { id: 'email', label: 'Email', type: 'email', auto: 'email' },
        { id: 'password', label: 'Password', type: 'password', auto: 'new-password' },
        { id: 'confirm', label: 'Confirm password', type: 'password', auto: 'new-password' },
      ].map((f) => (
        <div key={f.id} className="flex flex-col gap-1.5">
          <label htmlFor={f.id} className="text-sm font-medium">{f.label}</label>
          <input id={f.id} name={f.id} type={f.type} required autoComplete={f.auto} minLength={f.type === 'password' ? 8 : undefined} className="field h-11" />
        </div>
      ))}
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <Button type="submit" disabled={loading} className="h-11 rounded-full">
        {loading ? 'Creating account…' : 'Create account'}
      </Button>
      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{' '}
        <Link href="/auth/login" className="font-medium text-primary underline-offset-4 hover:underline">Sign in</Link>
      </p>
    </form>
  )
}
