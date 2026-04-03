'use client'

import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Hero3D } from './Hero3D'
import { Sparkles, ArrowRight } from 'lucide-react'
import { useRouter } from 'next/navigation'

export function Hero() {
  const router = useRouter()

  return (
    <section className="relative h-screen flex items-center justify-center overflow-hidden">
      <Hero3D />
      
      <div className="relative z-10 container mx-auto px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-medium mb-6 uppercase tracking-wider"
        >
          <Sparkles className="w-3 h-3" />
          AI-Powered Recruitment
        </motion.div>
        
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="text-5xl md:text-7xl lg:text-8xl font-bold tracking-tight mb-6"
        >
          Find Internships That <br />
          <span className="bg-gradient-to-r from-primary via-secondary to-primary bg-[length:200%_auto] animate-gradient bg-clip-text text-transparent">
            Actually Match
          </span> Your Skills
        </motion.h1>
        
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="text-text-muted text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed"
        >
          Upload your resume. AI reads it in 10 seconds. 
          Get matched to internships with exact skill scores and personalized learning roadmaps.
        </motion.p>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="flex flex-col md:flex-row items-center justify-center gap-4"
        >
          <Button size="lg" onClick={() => router.push('/upload')} className="h-14 px-8 bg-primary hover:bg-primary/80 text-white rounded-full text-lg shadow-[0_0_30px_rgba(108,99,255,0.4)] transition-all transform hover:scale-105">
            Analyze My Resume
            <ArrowRight className="ml-2 w-5 h-5" />
          </Button>
          <Button variant="ghost" size="lg" onClick={() => document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' })} className="h-14 px-8 text-text-primary rounded-full hover:bg-white/5">
            See how it works ↓
          </Button>
        </motion.div>
      </div>

      {/* Hero Fade Effect */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background to-transparent z-10" />
    </section>
  )
}
