import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getSessionProfile } from '@/lib/supabase/server'
import { signOut } from '@/app/actions/account'
import { AdminNav } from '@/components/admin/admin-nav'
import { Logo } from '@/components/site/logo'

export const metadata: Metadata = { title: 'Admin', robots: { index: false } }

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, profile } = await getSessionProfile()
  if (!user) redirect('/auth/login?next=/admin')
  if (profile?.role !== 'admin') redirect('/account')

  return (
    <div className="flex min-h-svh flex-col bg-muted lg:flex-row">
      <aside className="flex flex-col gap-6 border-b border-border bg-card p-4 lg:sticky lg:top-0 lg:h-svh lg:w-64 lg:border-b-0 lg:border-r lg:p-6">
        <div className="flex items-center justify-between">
          <Logo />
        </div>
        <AdminNav />
        <div className="mt-auto hidden flex-col gap-2 text-sm lg:flex">
          <Link href="/" className="text-muted-foreground hover:text-foreground">View website</Link>
          <form action={signOut}>
            <button type="submit" className="text-muted-foreground hover:text-foreground">Sign out</button>
          </form>
        </div>
      </aside>
      <main className="flex-1 p-4 md:p-8">{children}</main>
    </div>
  )
}
