import type { Metadata, Viewport } from 'next'
import { Cormorant_Garamond, Inter } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })
const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-cormorant',
})

export const metadata: Metadata = {
  title: {
    default: 'ORAH for AURA | Hair Salon in Freetown, Sierra Leone',
    template: '%s | ORAH for AURA',
  },
  description:
    'Beauty Begins with AURA @ ORAH. Full-service hair salon at Grafton Pipeline, Freetown — braiding, wig installs, natural hair care, colour and cuts. Book online or on WhatsApp.',
}

export const viewport: Viewport = {
  themeColor: '#fbf7f3',
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} ${cormorant.variable} bg-background`}>
      <body>
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
