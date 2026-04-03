'use client'

import { motion } from 'framer-motion'
import { GlassCard } from '@/components/ui/GlassCard'
import { FileUp, Cpu, Map } from 'lucide-react'

const steps = [
  {
    number: "01",
    title: "Upload Resume",
    description: "Drop your PDF resume. Our AI extracts your skills and experience in seconds.",
    icon: <FileUp className="w-8 h-8 text-primary" />,
  },
  {
    number: "02",
    title: "AI Analyzes Skills",
    description: "We compare your profile with 10k+ internship requirements to find perfect matches.",
    icon: <Cpu className="w-8 h-8 text-secondary" />,
  },
  {
    number: "03",
    title: "Get Roadmap",
    description: "See exactly which skills you're missing and get a personalized learning roadmap.",
    icon: <Map className="w-8 h-8 text-success" />,
  },
]

export function HowItWorks() {
  return (
    <section id="how-it-works" className="py-24 relative overflow-hidden">
      <div className="container mx-auto px-6">
        <div className="text-center mb-16">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-4xl md:text-5xl font-bold mb-4"
          >
            How It Works
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-text-muted max-w-2xl mx-auto"
          >
            Three simple steps to unlock your potential and land your dream internship.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {steps.map((step, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.2 }}
            >
              <GlassCard className="h-full group hover:border-primary/40 transition-colors">
                <div className="relative mb-6">
                  <div className="absolute -top-4 -right-4 text-7xl font-bold text-white/5 group-hover:text-primary/10 transition-colors pointer-events-none select-none tracking-tighter"
                       style={{ textShadow: "2px 2px 0px rgba(108, 99, 255, 0.2), 4px 4px 0px rgba(0, 0, 0, 0.3)" }}>
                    {step.number}
                  </div>
                  <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center border border-white/10 group-hover:bg-primary/20 group-hover:border-primary/30 transition-all duration-300">
                    {step.icon}
                  </div>
                </div>
                
                <h3 className="text-2xl font-bold mb-3">{step.title}</h3>
                <p className="text-text-muted leading-relaxed">
                  {step.description}
                </p>
              </GlassCard>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
