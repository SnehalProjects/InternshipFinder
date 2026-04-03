'use client'

import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import { Check, X } from 'lucide-react'

interface SkillPillProps {
  skill: string
  level: 'strong' | 'known' | 'learning' | 'missing'
  matchCount?: number
}

export function SkillPill({ skill, level, matchCount = 0 }: SkillPillProps) {
  return (
    <motion.div
      whileHover={{ y: -3, scale: 1.05 }}
      transition={{ type: "spring", stiffness: 400, damping: 10 }}
      className={cn(
        "relative group px-4 py-2 rounded-full text-xs font-bold transition-all duration-300",
        level === 'strong' && "bg-success/10 border border-success/40 text-success shadow-[0_0_15px_rgba(0,230,118,0.1)] hover:shadow-[0_0_20px_rgba(0,230,118,0.25)]",
        level === 'known' && "bg-primary/10 border border-primary/40 text-primary",
        level === 'learning' && "bg-warning/10 border border-warning/40 text-warning",
        level === 'missing' && "bg-danger/10 border border-dashed border-danger/40 text-danger"
      )}
    >
      <div className="flex items-center gap-2">
         {level === 'strong' && <Check className="w-3.5 h-3.5" />}
         {level === 'missing' && <X className="w-3.5 h-3.5" />}
         {skill}
      </div>

      {/* Tooltip */}
      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-1.5 bg-surface border border-white/10 rounded-lg text-[10px] text-text-muted opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap shadow-2xl z-50">
        Found in <span className="text-primary font-bold">{matchCount}</span> internships
        <div className="absolute top-full left-1/2 -translate-x-1/2 border-8 border-transparent border-t-surface" />
      </div>
    </motion.div>
  )
}
