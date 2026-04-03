'use client'

import { motion } from 'framer-motion'
import { GlassCard } from '@/components/ui/GlassCard'
import { SkillPill } from '@/components/ui/SkillPill'
import { TiltCard } from '@/components/ui/TiltCard'
import { Check, Info, Sparkles } from 'lucide-react'
import { cn } from '@/lib/utils'

interface Skill {
  name: string
  level: 'strong' | 'known' | 'learning'
}

interface PredictedRoleProps {
  role: string
  confidence: number
  alternateRoles: string[]
  skills: Skill[]
}

export function PredictedRoleCard({ role, confidence, alternateRoles, skills }: PredictedRoleProps) {
  return (
    <GlassCard className="w-full border-primary/20 bg-gradient-to-br from-primary/5 via-transparent to-secondary/5 overflow-hidden">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
        {/* Left: Role Info */}
        <div className="flex-grow space-y-4">
           <div className="flex items-center gap-2 text-xs font-bold text-primary uppercase tracking-widest">
              <Sparkles className="w-4 h-4" />
              Predicted Career Path
           </div>
           
           <h1 className="text-4xl md:text-6xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent tracking-tighter">
              {role}
           </h1>

           <div className="flex items-center gap-4">
              <div className="flex-grow max-w-xs space-y-1.5">
                 <div className="flex justify-between text-[10px] font-bold text-text-muted uppercase tracking-wider">
                    <span>Confidence Score</span>
                    <span className="text-primary">{confidence}%</span>
                 </div>
                 <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden border border-white/5">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${confidence}%` }}
                      transition={{ duration: 1.5, ease: "easeOut" }}
                      className="h-full bg-gradient-to-r from-primary to-secondary shadow-[0_0_10px_rgba(108,99,255,0.4)]"
                    />
                 </div>
              </div>
              <div className="h-8 w-px bg-white/10" />
              <div className="flex flex-wrap gap-2">
                 {alternateRoles.map((alt, i) => (
                    <span key={i} className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] font-medium text-text-muted">
                        Also: {alt}
                    </span>
                 ))}
              </div>
           </div>
        </div>

        {/* Right: Extracted Skills */}
        <div className="lg:max-w-md w-full">
           <div className="text-[10px] font-bold text-text-muted uppercase tracking-widest mb-4 flex items-center gap-2">
              <Info className="w-3 h-3" />
              Extracted Skills Profile
           </div>
           
           <div className="flex flex-wrap gap-3">
              {skills.map((skill, index) => (
                <SkillPill 
                  key={index}
                  skill={skill.name}
                  level={skill.level}
                  matchCount={Math.floor(Math.random() * 10) + 2}
                />
              ))}
           </div>
        </div>
      </div>
    </GlassCard>
  )
}
