import { Navbar } from '@/components/landing/Navbar'
import { Hero } from '@/components/sections/Hero'
import { StatsBar } from '@/components/landing/StatsBar'
import { HowItWorks } from '@/components/sections/HowItWorks'
import { FeatureGrid } from '@/components/sections/FeatureGrid'
import { CTAFooter } from '@/components/landing/CTAFooter'
import { GuestBanner } from '@/components/ui/GuestBanner'

export default function Home() {
  return (
    <main className="min-h-screen bg-background relative selection:bg-primary selection:text-white">
      {/* Background Animated Grain/Mesh Effect */}
      <div className="fixed inset-0 z-[-1] pointer-events-none opacity-20">
         <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(108,99,255,0.1),transparent)] blur-[100px]" />
         <div className="absolute top-0 right-0 w-full h-full bg-[url('/noise.svg')] opacity-10" />
      </div>

      <Navbar />
      <GuestBanner />
      
      <div className="flex flex-col">
        <Hero />
        <StatsBar />
        <HowItWorks />
        <FeatureGrid />
        <CTAFooter />
      </div>

      {/* Floating CTA for Mobile */}
      <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 md:hidden">
         <button className="glass px-8 py-4 rounded-full font-bold shadow-2xl border-primary/20 text-primary">
            Get Matched Now
         </button>
      </div>
    </main>
  )
}
