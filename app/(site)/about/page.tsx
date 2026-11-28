import type { Metadata } from 'next'
import Image from 'next/image'
import { Eyebrow, PageHero } from '@/components/site/section'

export const metadata: Metadata = { title: 'About Us', description: 'The story, mission and values behind ORAH for AURA hair salon in Freetown.' }

const VALUES = [
  { title: 'Care', text: 'Healthy hair first. We protect your edges, scalp and natural texture in every service.' },
  { title: 'Craft', text: 'Neat parts, clean installs and precise finishes — attention to detail is our signature.' },
  { title: 'Welcome', text: 'Women, men and children are all at home here. Every client is treated like family.' },
  { title: 'Honesty', text: 'Clear prices, realistic timings and advice you can trust.' },
]

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About us"
        title="Where beauty begins"
        description="ORAH for AURA is a full-service hair salon at Grafton Pipeline, Freetown — created to give every client a moment of calm and a look they love."
      />
      <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 md:grid-cols-2 md:py-24">
        <div className="flex flex-col gap-5">
          <Eyebrow>Our story</Eyebrow>
          <h2 className="text-4xl font-medium md:text-5xl">Born from a love of hair</h2>
          <p className="leading-relaxed text-muted-foreground">
            ORAH for AURA began with a simple belief: that every person carries their own aura, and the right hair
            lets it shine. What started as a passion for braiding and styling has grown into a full-service salon
            offering braids, wigs, natural hair care, colour and cuts.
          </p>
          <p className="leading-relaxed text-muted-foreground">
            Our team brings skill, patience and creativity to every appointment, in a space designed to feel elegant,
            relaxing and welcoming.
          </p>
        </div>
        <div className="relative aspect-[4/3] overflow-hidden rounded-3xl">
          <Image src="/images/salon.png" alt="The ORAH for AURA salon interior" fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
        </div>
      </section>
      <section className="bg-muted">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 md:grid-cols-2">
          <div className="flex flex-col gap-3">
            <Eyebrow>Mission</Eyebrow>
            <p className="font-serif text-2xl leading-snug md:text-3xl">
              To deliver professional, healthy and beautiful hair services that leave every client confident and cared for.
            </p>
          </div>
          <div className="flex flex-col gap-3">
            <Eyebrow>Vision</Eyebrow>
            <p className="font-serif text-2xl leading-snug md:text-3xl">
              To be Freetown&apos;s most trusted and loved destination for hair — known for quality, elegance and warmth.
            </p>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-4 py-16 md:py-24">
        <div className="mb-10 flex flex-col gap-3">
          <Eyebrow>Our values</Eyebrow>
          <h2 className="text-4xl font-medium md:text-5xl">What we stand for</h2>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {VALUES.map((v, i) => (
            <div key={v.title} className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-6">
              <span className="font-serif text-3xl italic text-primary">{`0${i + 1}`}</span>
              <h3 className="text-2xl font-medium">{v.title}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">{v.text}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="px-4 pb-20">
        <div className="mx-auto grid max-w-6xl gap-4 md:grid-cols-3">
          {['/images/braiding.png', '/images/wigs.png', '/images/hair-care.png'].map((src) => (
            <div key={src} className="relative aspect-square overflow-hidden rounded-3xl">
              <Image src={src} alt="Hair styled at ORAH for AURA" fill sizes="(min-width: 768px) 33vw, 100vw" className="object-cover" />
            </div>
          ))}
        </div>
      </section>
    </>
  )
}
