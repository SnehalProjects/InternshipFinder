'use client'

import { motion } from 'framer-motion'
import { GlassCard } from '@/components/ui/GlassCard'
import { Button } from '@/components/ui/button'
import { BookOpen, CheckCircle2, Circle, Clock, ExternalLink } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface Resource {
  title: string
  url: string
  type: string
}

export interface Week {
  weekNumber: number
  title: string
  description: string
  status: 'completed' | 'current' | 'upcoming'
  resources: Resource[]
  estimatedHours: number
}

interface WeekCardProps {
  week: Week
  onComplete: (weekNumber: number) => void
}

export function WeekCard({ week, onComplete }: WeekCardProps) {
  return (
    <GlassCard className={cn(
      "border-white/5 transition-all duration-500",
      week.status === 'current' && "border-primary/40 shadow-[0_0_30px_rgba(108,99,255,0.1)]",
      week.status === 'completed' && "opacity-80"
    )}>
      <div className="flex flex-col md:flex-row justify-between gap-6">
        <div className="space-y-4">
           <div className="flex items-center gap-3">
             <span className={cn(
               "px-2 py-0.5 rounded text-[10px] font-bold uppercase",
               week.status === 'completed' && "bg-success/10 text-success border border-success/20",
               week.status === 'current' && "bg-primary/20 text-primary border border-primary/40 animate-pulse",
               week.status === 'upcoming' && "bg-white/5 text-text-muted border border-white/10"
             )}>
                Week {week.weekNumber} • {week.status}
             </span>
             <div className="flex items-center gap-1.5 text-[10px] text-text-muted font-bold">
               <Clock className="w-3 h-3" />
               {week.estimatedHours} Hours
             </div>
           </div>

           <h3 className="text-2xl font-bold">{week.title}</h3>
           <p className="text-text-muted text-sm leading-relaxed max-w-xl">
             {week.description}
           </p>

           <div className="space-y-3 pt-2">
             <h4 className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Learning Resources</h4>
             <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
               {week.resources.map((resource, i) => (
                 <a 
                   key={i} 
                   href={resource.url} 
                   target="_blank"
                   className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5 hover:border-primary/40 hover:bg-white/[0.08] transition-all group"
                 >
                   <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-surface flex items-center justify-center border border-white/5">
                        <BookOpen className="w-4 h-4 text-primary" />
                      </div>
                      <div>
                        <div className="text-xs font-bold truncate max-w-[120px]">{resource.title}</div>
                        <div className="text-[9px] text-text-muted uppercase">{resource.type}</div>
                      </div>
                   </div>
                   <ExternalLink className="w-3 h-3 text-text-muted group-hover:text-primary transition-colors" />
                 </a>
               ))}
             </div>
           </div>
        </div>

        <div className="shrink-0 flex flex-col justify-center items-center md:items-end gap-4 border-t md:border-t-0 md:border-l border-white/10 pt-6 md:pt-0 md:pl-8">
           {week.status === 'completed' ? (
             <div className="flex flex-col items-center gap-2">
               <div className="w-12 h-12 rounded-full bg-success/10 border border-success/30 flex items-center justify-center text-success">
                  <CheckCircle2 className="w-6 h-6" />
               </div>
               <span className="text-[10px] font-bold text-success uppercase">Completed</span>
             </div>
           ) : (
             <Button 
               onClick={() => onComplete(week.weekNumber)}
               className={cn(
                 "h-12 px-6 rounded-xl font-bold transition-all",
                 week.status === 'current' ? "bg-primary text-white shadow-lg shadow-primary/20" : "bg-white/5 text-text-muted hover:bg-white/10"
               )}
             >
               Mark Complete
             </Button>
           )}
        </div>
      </div>
    </GlassCard>
  )
}
