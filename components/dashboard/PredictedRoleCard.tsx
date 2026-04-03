'use client'

import { motion } from 'framer-motion'
import { GlassCard } from '@/components/ui/GlassCard'
import { Sparkles } from 'lucide-react'

interface PredictedRoleProps {
  role: string
  confidence: number
  alternateRoles: string[]
}

/** Role + confidence only — skills are shown once in the dashboard “Detected skills” panel. */
export function PredictedRoleCard({ role, confidence, alternateRoles }: PredictedRoleProps) {
  return (
    <GlassCard className="w-full border-primary/20 bg-gradient-to-br from-primary/5 via-transparent to-secondary/5 overflow-hidden">
      <div className="flex flex-col gap-6">
        <div className="flex items-center gap-2 text-xs font-bold text-primary uppercase tracking-widest">
          <Sparkles className="w-4 h-4" />
          Predicted career path
        </div>

        <h2 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent tracking-tighter">
          {role}
        </h2>

        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="flex-grow max-w-xs space-y-1.5">
            <div className="flex justify-between text-[10px] font-bold text-text-muted uppercase tracking-wider">
              <span>Confidence score</span>
              <span className="text-primary">{confidence}%</span>
            </div>
            <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden border border-white/5">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${confidence}%` }}
                transition={{ duration: 1.5, ease: 'easeOut' }}
                className="h-full bg-gradient-to-r from-primary to-secondary shadow-[0_0_10px_rgba(108,99,255,0.4)]"
              />
            </div>
          </div>
          <div className="h-px sm:h-8 sm:w-px bg-white/10" />
          <div className="flex flex-wrap gap-2">
            {alternateRoles.map((alt, i) => (
              <span
                key={i}
                className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] font-medium text-text-muted"
              >
                Also: {alt}
              </span>
            ))}
          </div>
        </div>
      </div>
    </GlassCard>
  )
}
