'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Menu, X } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export function MobileNav({
  links,
  accountHref,
  accountLabel,
}: {
  links: { href: string; label: string }[]
  accountHref: string
  accountLabel: string
}) {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)

  return (
    <div className="lg:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? 'Close menu' : 'Open menu'}
        onClick={() => setOpen((v) => !v)}
        className="flex size-10 items-center justify-center rounded-full border border-border"
      >
        {open ? <X className="size-5" /> : <Menu className="size-5" />}
      </button>
      {open && (
        <div id="mobile-menu" className="absolute inset-x-0 top-full border-b border-border bg-background shadow-sm">
          <nav aria-label="Mobile" className="mx-auto flex max-w-6xl flex-col px-4 py-4">
            {links.map((l) => (
              <Link key={l.href} href={l.href} onClick={close} className="border-b border-border/60 py-3 text-base">
                {l.label}
              </Link>
            ))}
            <Link href={accountHref} onClick={close} className="py-3 text-base">
              {accountLabel}
            </Link>
            <Link href="/book" onClick={close} className={cn(buttonVariants(), 'mt-2 h-11 rounded-full')}>
              Book appointment
            </Link>
          </nav>
        </div>
      )}
    </div>
  )
}
