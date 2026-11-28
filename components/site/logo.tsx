import Link from 'next/link'
import { cn } from '@/lib/utils'

export function Logo({ className, light = false }: { className?: string; light?: boolean }) {
  return (
    <Link href="/" className={cn('group inline-flex items-center gap-2.5', className)} aria-label="ORAH for AURA home">
      <span
        aria-hidden="true"
        className={cn(
          'flex size-9 items-center justify-center rounded-full border font-serif text-lg italic',
          light ? 'border-primary-foreground/50 text-primary-foreground' : 'border-primary/40 text-primary',
        )}
      >
        A
      </span>
      <span className="flex flex-col leading-none">
        <span className={cn('font-serif text-xl font-semibold tracking-wide', light ? 'text-primary-foreground' : 'text-foreground')}>
          ORAH <span className="italic font-normal">for</span> AURA
        </span>
        <span className={cn('mt-0.5 text-[10px] uppercase tracking-[0.25em]', light ? 'text-primary-foreground/70' : 'text-muted-foreground')}>
          Hair Salon
        </span>
      </span>
    </Link>
  )
}
