import { cn } from '@/lib/utils'

export function Eyebrow({ children, className }: { children: React.ReactNode; className?: string }) {
  return <p className={cn('text-xs font-medium uppercase tracking-[0.25em] text-primary', className)}>{children}</p>
}

export function PageHero({ eyebrow, title, description }: { eyebrow: string; title: string; description?: string }) {
  return (
    <section className="border-b border-border bg-muted">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-14 md:py-20">
        <Eyebrow>{eyebrow}</Eyebrow>
        <h1 className="max-w-3xl text-4xl font-medium leading-tight md:text-6xl">{title}</h1>
        {description && <p className="max-w-2xl text-pretty text-base leading-relaxed text-muted-foreground md:text-lg">{description}</p>}
      </div>
    </section>
  )
}

export function Stars({ rating, className }: { rating: number; className?: string }) {
  return (
    <span className={cn('inline-flex gap-0.5 text-primary', className)} role="img" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <svg key={i} viewBox="0 0 20 20" className="size-4" fill={i <= rating ? 'currentColor' : 'none'} stroke="currentColor" aria-hidden="true">
          <path d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9z" strokeWidth="1.2" strokeLinejoin="round" />
        </svg>
      ))}
    </span>
  )
}
