export const SALON = {
  name: 'ORAH for AURA',
  tagline: 'Beauty Begins with AURA @ ORAH',
  address: 'Grafton Pipeline, Freetown, Sierra Leone',
  phone: '030859754',
  phoneHref: 'tel:+23230859754',
  whatsapp: '074453348',
  whatsappIntl: '23274453348',
  email: 'jusjasmine3@gmail.com',
  hours: 'Monday – Saturday, 9:00 AM – 9:00 PM',
  closed: 'Sunday: Closed',
  mapQuery: 'Grafton, Freetown, Sierra Leone',
}

export function whatsappLink(message?: string) {
  const base = `https://wa.me/${SALON.whatsappIntl}`
  return message ? `${base}?text=${encodeURIComponent(message)}` : base
}

export const CATEGORY_LABELS: Record<string, string> = {
  braiding: 'Braiding',
  wigs: 'Wig Services',
  hair_care: 'Hair Care',
  other: 'Other Services',
}

export const GALLERY_LABELS: Record<string, string> = {
  braiding: 'Braiding',
  wigs: 'Wigs',
  transformations: 'Transformations',
  treatments: 'Treatments',
  other: 'Other',
}

export const STATUS_LABELS: Record<string, string> = {
  pending: 'Pending review',
  approved: 'Approved',
  awaiting_deposit: 'Awaiting deposit',
  confirmed: 'Confirmed',
  completed: 'Completed',
  rejected: 'Rejected',
  cancelled: 'Cancelled',
}

export const PAYMENT_METHOD_LABELS: Record<string, string> = {
  orange_money: 'Orange Money',
  afrimoney: 'Afrimoney',
  card: 'Card',
  bank_transfer: 'Bank transfer',
  cash: 'Cash',
}

export const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

export type Service = {
  id: string
  name: string
  category: string
  description: string
  image_url: string | null
  price_sle: number
  price_usd: number
  duration_minutes: number
  is_active: boolean
  sort_order: number
}

export type Staff = {
  id: string
  name: string
  photo_url: string | null
  specialities: string[]
  bio: string
  is_active: boolean
  sort_order: number
}

export function formatMoney(amount: number | string, currency: string) {
  const n = Number(amount)
  if (currency === 'USD') return `$${n.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`
  return `SLE ${n.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`
}

// Freetown runs on GMT (UTC+0) year-round, so UTC formatting matches local time.
export function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString('en-GB', {
    timeZone: 'UTC',
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  })
}

export function formatDuration(minutes: number) {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  if (!h) return `${m} min`
  return m ? `${h} hr ${m} min` : `${h} hr${h > 1 ? 's' : ''}`
}
