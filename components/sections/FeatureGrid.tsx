'use client'

import { motion } from 'framer-motion'
import { TiltCard } from '../ui/TiltCard'
import { Brain, Target, Route, Zap, Shield, Search } from 'lucide-react'

const features = [
  {
    title: "AI Skill Extraction",
    description: "Deep parsing of your resume using LLMs to identify 50+ granular skills, certifications, and experience levels.",
    icon: <Brain className="w-8 h-8" />,
    color: "#6C63FF"
  },
  {
    title: "Smart Match Score",
    description: "A multi-dimensional scoring system that evaluates technical skills, soft skills, and role-alignment.",
    icon: <Target className="w-8 h-8" />,
    color: "#00D4FF"
  },
  {
    title: "Skill Gap Analysis",
    description: "Visualization of missing skills between your profile and internships, prioritized by importance.",
    icon: <Search className="w-8 h-8" />,
    color: "#00E676"
  },
  {
    title: "Learning Roadmap",
    description: "Personalized week-by-week roadmaps with curated resources to bridge your skill gaps faster.",
    icon: <Route className="w-8 h-8" />,
    color: "#FFB300"
  },
  {
    title: "Cloud Performance",
    description: "Experience ultra-fast matching with our global CDN and edge-computing infrastructure.",
    icon: <Zap className="w-8 h-8" />,
    color: "#FF4444"
  },
  {
    title: "Privacy First",
    description: "Your data is encrypted and secure. We focus on ethical AI and never sell your personal information.",
    icon: <Shield className="w-8 h-8" />,
    color: "#6C63FF"
  },
]

export function FeatureGrid() {
  return (
    <section id="features" className="py-24 bg-surface/30">
      <div className="container mx-auto px-6">
        <div className="text-center mb-16">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-4xl md:text-5xl font-bold mb-4 tracking-tighter"
          >
            Powered by Intelligence
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-text-muted max-w-2xl mx-auto font-medium"
          >
            We don't just search for internships—we build the bridge between where you are and where you want to be.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
            >
              <TiltCard className="h-full">
                <div className="glass p-12 rounded-[2.5rem] border-white/5 h-full relative group">
                  <div 
                    className="w-16 h-16 rounded-2xl flex items-center justify-center mb-8 border border-white/10 group-hover:scale-110 transition-transform duration-300"
                    style={{ backgroundColor: `${feature.color}15`, color: feature.color }}
                  >
                    {feature.icon}
                  </div>
                  <h3 className="text-2xl font-bold mb-4">{feature.title}</h3>
                  <p className="text-text-muted leading-relaxed font-medium">
                    {feature.description}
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
