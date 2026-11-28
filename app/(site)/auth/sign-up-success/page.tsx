import { AuthShell } from '@/components/auth/auth-shell'

export default function SignUpSuccessPage() {
  return (
    <AuthShell title="Check your email" description="We've sent you a confirmation link.">
      <p className="text-sm leading-relaxed text-muted-foreground">
        Click the link in your inbox to activate your account, then sign in to see your bookings.
      </p>
    </AuthShell>
  )
}
