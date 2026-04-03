'use client'

import { motion } from 'framer-motion'
import { GlassCard } from '@/components/ui/GlassCard'
import { Button } from '@/components/ui/button'
import { ArrowRight, BookOpen, Clock, Users } from 'lucide-react'

export interface SkillGap {
  name: string
  count: number
  progress: number
  category: string
}

interface SkillGapSummaryProps {
  gaps: SkillGap[]
}

export function SkillGapSummary({ gaps }: SkillGapSummaryProps) {
  return (
    <div className="py-6 overflow-hidden">
      <div className="flex items-center justify-between mb-6 px-2">
        <h3 className="text-xl font-bold tracking-tight">Top Global Skill Gaps</h3>
        <p className="text-xs text-text-muted font-bold uppercase tracking-widest">
           Found across all matches
        </p>
      </div>

      <div className="flex gap-6 overflow-x-auto pb-4 no-scrollbar -mx-2 px-2 snap-x">
        {gaps.map((gap, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: index * 0.1 }}
            className="snap-start shrink-0 min-w-[280px]"
          >
            <GlassCard className="h-full border-white/5 hover:border-primary/20 transition-all duration-300">
               <div className="flex items-center justify-between mb-4">
                  <div className="px-2 py-1 rounded bg-white/5 border border-white/10 text-[8px] font-bold text-text-muted uppercase tracking-widest">
                    {gap.category}
                  </div>
                  <div className="flex items-center gap-1 text-[10px] text-text-muted">
                    <Users className="w-3 h-3 text-primary" />
                    {gap.count} internships
                  </div>
               </div>
               
               <h4 className="text-lg font-bold mb-4">{gap.name}</h4>
               
               <div className="space-y-4">
                 <div className="space-y-2">
                   <div className="flex justify-between text-[10px] font-bold text-text-muted uppercase">
                      <span>Proficiency</span>
                      <span>{gap.progress}%</span>
                   </div>
                   <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        whileInView={{ width: `${gap.progress}%` }}
                        viewport={{ once: true }}
                        transition={{ duration: 1, delay: 0.5 }}
                        className="h-full bg-primary"
                      />
                   </div>
                 </div>

                 <Button variant="outline" size="sm" className="w-full h-10 rounded-xl border-white/10 hover:border-primary/40 hover:bg-primary/10 text-xs font-bold group">
                    Start Learning
                    <BookOpen className="ml-2 w-3 h-3 group-hover:scale-110 transition-transform" />
                 </Button>
               </div>
            </GlassCard>
          </motion.div>
        ))}
        
        {/* Final "Explore All" card */}
        <motion.div className="snap-start shrink-0 min-w-[280px]">
           <GlassCard className="h-full bg-primary/5 flex flex-col items-center justify-center text-center p-8 border border-dashed border-primary/40 cursor-pointer group">
              <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <ArrowRight className="w-6 h-6 text-primary" />
              </div>
              <h4 className="text-lg font-bold mb-2">View All Gaps</h4>
              <p className="text-xs text-text-muted">See the combined 24 skill gaps in our database.</p>
           </GlassCard>
        </motion.div>
      </div>
    </div>
  )
}
