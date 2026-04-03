'use client'

import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

interface TimelineDotProps {
  status: 'completed' | 'current' | 'upcoming'
}

export function TimelineDot({ status }: TimelineDotProps) {
  return (
    <div className="relative flex items-center justify-center w-12 h-12 shrink-0">
      {status === 'current' && (
        <>
          <motion.div
            initial={{ scale: 1, opacity: 0.5 }}
            animate={{ scale: 1.5, opacity: 0 }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="absolute inset-0 rounded-full bg-primary/40 border border-primary/40"
          />
          <div className="absolute inset-2 rounded-full border-2 border-primary animate-pulse" />
        </>
      )}
      
      <motion.div
        animate={status === 'current' ? { scale: [1, 1.2, 1] } : {}}
        transition={{ repeat: Infinity, duration: 2 }}
        className={cn(
          "relative w-4 h-4 rounded-full z-10",
          status === 'completed' && "bg-success shadow-[0_0_15px_rgba(0,230,118,0.5)]",
          status === 'current' && "bg-primary shadow-[0_0_20px_rgba(108,99,255,1)]",
          status === 'upcoming' && "bg-white/10 border border-white/20"
        )}
      />
    </div>
  )
}
