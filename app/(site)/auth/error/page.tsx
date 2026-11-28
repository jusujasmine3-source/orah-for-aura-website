import Link from 'next/link'
import { AuthShell } from '@/components/auth/auth-shell'

export default function AuthErrorPage() {
  return (
    <AuthShell title="Something went wrong" description="That link is invalid or has expired.">
      <Link href="/auth/login" className="text-sm font-medium text-primary hover:underline">Back to sign in</Link>
    </AuthShell>
  )
}
