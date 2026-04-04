'use client'

import { motion } from 'framer-motion'
import { Lock, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useState } from 'react'
import { AuthModal } from './AuthModal'
import { useSession } from '@/hooks/useSession'

export function GuestBanner() {
  const { isGuest } = useSession()
  const [isAuthOpen, setIsAuthOpen] = useState(false)

  if (!isGuest) return null

  return (
    <>
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        initialMode="signin"
        nextPath="/dashboard"
      />
      
      <motion.div
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        className="fixed top-20 left-1/2 -translate-x-1/2 z-40 w-full max-w-lg px-6"
      >
        <div className="glass px-6 py-2 rounded-full border-primary/20 flex items-center justify-between gap-4 shadow-[0_8px_32px_rgba(0,0,0,0.4)]">
          <div className="flex items-center gap-3">
             <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center border border-primary/20">
                <Lock className="w-4 h-4 text-primary" />
             </div>
             <p className="text-xs font-bold text-text-muted">
                <span className="text-white">Save Your Progress</span> • Results shown instantly
             </p>
          </div>
          
          <button 
            onClick={() => setIsAuthOpen(true)}
            className="text-[10px] font-bold uppercase tracking-widest text-primary hover:text-white transition-colors flex items-center gap-1 group"
          >
            Sign In 
            <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </motion.div>
    </>
  )
}
