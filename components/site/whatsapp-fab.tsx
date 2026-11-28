import { MessageCircle } from 'lucide-react'
import { whatsappLink } from '@/lib/salon'

export function WhatsAppFab() {
  return (
    <a
      href={whatsappLink('Hello ORAH for AURA, I would like to book an appointment.')}
      target="_blank"
      rel="noreferrer"
      className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full bg-[#1f8f4e] px-4 py-3 text-sm font-medium text-white shadow-lg transition-transform hover:scale-105"
    >
      <MessageCircle className="size-5" aria-hidden="true" />
      <span className="hidden sm:inline">Chat on WhatsApp</span>
      <span className="sr-only sm:hidden">Chat on WhatsApp</span>
    </a>
  )
}
