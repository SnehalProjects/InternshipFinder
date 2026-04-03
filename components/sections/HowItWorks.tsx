'use client'

import { motion } from 'framer-motion'
import { TiltCard } from '../ui/TiltCard'
import { FileUp, Cpu, Map } from 'lucide-react'

const steps = [
  {
    number: "01",
    title: "Upload Resume",
    description: "Drop your PDF resume. Our AI extracts your skills and experience in seconds.",
    icon: <FileUp className="w-10 h-10 text-primary" />,
  },
  {
    number: "02",
    title: "AI Analysis",
    description: "We compare your profile with 10k+ internship requirements to find perfect matches.",
    icon: <Cpu className="w-10 h-10 text-secondary" />,
  },
  {
    number: "03",
    title: "Get Roadmap",
    description: "See your missing skills and get a personalized learning roadmap to bridge them.",
    icon: <Map className="w-10 h-10 text-success" />,
  },
]

export function HowItWorks() {
  return (
    <section id="how-it-works" className="py-32 relative overflow-hidden">
      <div className="container mx-auto px-6">
        <div className="text-center mb-24">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-4xl md:text-6xl font-bold mb-6 tracking-tight"
          >
            How It Works
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-text-muted text-lg max-w-2xl mx-auto font-medium"
          >
            Three simple steps to unlock your potential and land your dream internship.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {steps.map((step, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.2 }}
            >
              <TiltCard className="h-full">
                <div className="glass p-12 rounded-[2.5rem] border-white/5 h-full relative group">
                  <div className="absolute top-8 right-12 text-8xl font-black text-white/5 group-hover:text-primary/10 transition-colors pointer-events-none select-none tracking-tighter"
                       style={{ textShadow: "2px 2px 0px rgba(108, 99, 255, 0.1), 4px 4px 0px rgba(0, 0, 0, 0.2)" }}>
                    {step.number}
                  </div>
                  <div className="w-20 h-20 rounded-3xl bg-white/5 flex items-center justify-center border border-white/10 group-hover:bg-primary/20 group-hover:border-primary/40 transition-all duration-300 mb-10 shadow-2xl">
                    {step.icon}
                  </div>
                  
                  <h3 className="text-2xl font-bold mb-4">{step.title}</h3>
                  <p className="text-text-muted leading-relaxed font-medium">
                    {step.description}
                  </p>
                </div>
              </TiltCard>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
