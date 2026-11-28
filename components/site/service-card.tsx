import Image from 'next/image'
import Link from 'next/link'
import { Clock } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { formatDuration, formatMoney, type Service } from '@/lib/salon'
import { cn } from '@/lib/utils'

export function ServiceCard({ service }: { service: Service }) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card">
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        <Image
          src={service.image_url || '/images/other.png'}
          alt={service.name}
          fill
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-2xl font-medium leading-tight">{service.name}</h3>
          <span className="inline-flex shrink-0 items-center gap-1 text-xs text-muted-foreground">
            <Clock className="size-3.5" aria-hidden="true" />
            {formatDuration(service.duration_minutes)}
          </span>
        </div>
        <p className="flex-1 text-sm leading-relaxed text-muted-foreground">{service.description}</p>
        <div className="flex items-end justify-between gap-3 border-t border-border pt-4">
          <div>
            <p className="text-[11px] uppercase tracking-widest text-muted-foreground">From</p>
            <p className="font-medium">
              {formatMoney(service.price_sle, 'SLE')}{' '}
              <span className="text-sm font-normal text-muted-foreground">/ {formatMoney(service.price_usd, 'USD')}</span>
            </p>
          </div>
          <Link href={`/book?service=${service.id}`} className={cn(buttonVariants(), 'h-9 rounded-full px-4')}>
            Book
          </Link>
        </div>
      </div>
    </article>
  )
}
