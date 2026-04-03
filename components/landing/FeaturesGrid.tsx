'use client'

import { motion } from 'framer-motion'
import { GlassCard } from '@/components/ui/GlassCard'
import { Brain, Target, Route, Zap, Shield, Search } from 'lucide-react'

const features = [
  {
    title: "AI Skill Extraction",
    description: "Deep parsing of your resume using LLMs to identify 50+ granular skills, certifications, and experience levels.",
    icon: <Brain className="w-6 h-6" />,
    color: "#6C63FF"
  },
  {
    title: "Smart Match Score",
    description: "A multi-dimensional scoring system that evaluates technical skills, soft skills, and role-alignment.",
    icon: <Target className="w-6 h-6" />,
    color: "#00D4FF"
  },
  {
    title: "Skill Gap Analysis",
    description: "Visualization of missing skills between your profile and every internship, prioritized by importance.",
    icon: <Search className="w-6 h-6" />,
    color: "#00E676"
  },
  {
    title: "Learning Roadmap",
    description: "Personalized week-by-week roadmaps with curated resources to bridge your skill gaps faster.",
    icon: <Route className="w-6 h-6" />,
    color: "#FFB300"
  },
  {
    title: "Instant Verification",
    description: "Verify your skills through integrated assessments and get a 'Verified' badge for recruiters.",
    icon: <Shield className="w-6 h-6" />,
    color: "#FF4444"
  },
  {
    title: "Real-time Pipeline",
    description: "Our pipeline updates match scores instantly as you add projects or learn new technologies.",
    icon: <Zap className="w-6 h-6" />,
    color: "#6C63FF"
  },
]

export function FeaturesGrid() {
  return (
    <section id="features" className="py-24 bg-surface/30">
      <div className="container mx-auto px-6">
        <div className="text-center mb-16">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-4xl md:text-5xl font-bold mb-4"
          >
            Powered by Intelligence
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-text-muted max-w-2xl mx-auto"
          >
            We don't just search for internships—we build the bridge between where you are and where you want to be.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
            >
              <GlassCard className="h-full border-white/5 hover:border-primary/30 group">
                <div 
                  className="w-12 h-12 rounded-xl flex items-center justify-center mb-6 border border-white/10 group-hover:scale-110 transition-transform duration-300"
                  style={{ backgroundColor: `${feature.color}10`, color: feature.color }}
                >
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                <p className="text-text-muted text-sm leading-relaxed">
                  {feature.description}
                </p>
                
                {/* 3D Match Score Ring Mockup */}
                <div className="mt-8 flex items-center justify-between pt-6 border-t border-white/5">
                   <div className="text-xs text-text-muted uppercase tracking-widest font-mono">Matched by AI</div>
                   <div className="w-10 h-10 rounded-full border-2 border-primary/20 flex items-center justify-center relative">
                      <div className="absolute inset-0 rounded-full border-2 border-primary border-t-transparent animate-spin-slow" />
                      <span className="text-[10px] font-bold text-primary">98%</span>
                   </div>
                </div>
              </GlassCard>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
