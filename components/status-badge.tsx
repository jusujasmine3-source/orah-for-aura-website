import { STATUS_LABELS } from '@/lib/salon'
import { cn } from '@/lib/utils'

const STYLES: Record<string, string> = {
  pending: 'bg-accent text-accent-foreground',
  approved: 'bg-secondary text-secondary-foreground',
  awaiting_deposit: 'bg-secondary text-secondary-foreground',
  confirmed: 'bg-primary text-primary-foreground',
  completed: 'bg-muted text-foreground',
  rejected: 'bg-destructive/10 text-destructive',
  cancelled: 'bg-destructive/10 text-destructive',
}

export function StatusBadge({ status }: { status: string }) {
  return <span className={cn('rounded-full px-3 py-1 text-xs font-medium', STYLES[status])}>{STATUS_LABELS[status] ?? status}</span>
}
