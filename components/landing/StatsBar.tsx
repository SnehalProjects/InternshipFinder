'use client'

import { motion } from 'framer-motion'
import { Briefcase, Building2, Cpu, Globe, Rocket } from 'lucide-react'

const stats = [
  { text: "500+ Internships Analyzed", icon: <Briefcase className="w-5 h-5" /> },
  { text: "10,000+ AI Match Points", icon: <Cpu className="w-5 h-5" /> },
  { text: "Worldwide Opportunities", icon: <Globe className="w-5 h-5" /> },
  { text: "Accelerated Learning", icon: <Rocket className="w-5 h-5" /> },
  { text: "Top Companies Integrated", icon: <Building2 className="w-5 h-5" /> },
]

const companies = [
  "Google", "Microsoft", "Flipkart", "CRED", "Swiggy", "Amazon", "Tesla", "Stripe", "Airbnb"
]

export function StatsBar() {
  return (
    <div className="py-10 border-y border-white/5 bg-white/[0.02] backdrop-blur-sm relative overflow-hidden">
      <div className="flex whitespace-nowrap overflow-hidden">
        <motion.div
           animate={{ x: [0, -1000] }}
            transition={{ 
              x: {
                repeat: Infinity,
                repeatType: "loop",
                duration: 20,
                ease: "linear",
              }
            }}
            className="flex items-center gap-16 px-8"
        >
          {[...stats, ...stats].map((stat, index) => (
            <div key={index} className="flex items-center gap-4 text-text-muted font-medium uppercase tracking-widest text-xs">
              <span className="text-primary">{stat.icon}</span>
              {stat.text}
              <span className="mx-4 text-white/10">|</span>
            </div>
          ))}
        </motion.div>
      </div>

      <div className="mt-6 flex whitespace-nowrap overflow-hidden">
        <motion.div
           animate={{ x: [-1000, 0] }}
            transition={{ 
              x: {
                repeat: Infinity,
                repeatType: "loop",
                duration: 25,
                ease: "linear",
              }
            }}
            className="flex items-center gap-20 px-8"
        >
          {[...companies, ...companies].map((company, index) => (
            <div key={index} className="text-2xl font-bold text-white/10 hover:text-white/20 transition-colors cursor-default select-none tracking-tighter">
              {company}
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  )
}
