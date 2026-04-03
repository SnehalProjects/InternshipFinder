'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { X, Lock, LogIn, Github, Mail } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface LoginModalProps {
  isOpen: boolean
  onClose: () => void
  message?: string
}

export function LoginModal({ isOpen, onClose, message }: LoginModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-background/80 backdrop-blur-md z-[100] cursor-pointer"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md p-8 glass rounded-[2.5rem] border-primary/20 z-[101] shadow-[0_0_50px_rgba(108,99,255,0.2)]"
          >
            <button 
              onClick={onClose}
              className="absolute top-6 right-6 p-2 rounded-full hover:bg-white/5 text-text-muted transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center mb-10">
               <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-6 border border-primary/20">
                  <Lock className="w-8 h-8 text-primary" />
               </div>
               <h2 className="text-3xl font-bold mb-3 tracking-tight">Save Your Progress</h2>
               <p className="text-text-muted text-sm px-6 leading-relaxed">
                  {message || "Sign in to save your internships, track your skill growth, and generate personalized learning roadmaps."}
               </p>
            </div>

            <div className="space-y-4">
               <Button className="w-full h-14 bg-primary hover:bg-primary/80 text-white rounded-2xl text-lg font-bold flex items-center justify-center gap-3 shadow-lg shadow-primary/20 transition-all transform hover:scale-[1.02]">
                  <LogIn className="w-5 h-5" />
                  Sign In with Supabase
               </Button>
               
               <div className="flex gap-4">
                  <Button variant="outline" className="flex-grow h-12 rounded-xl border-white/10 hover:bg-white/5 text-xs text-text-muted">
                     <Github className="w-4 h-4 mr-2" />
                     GitHub
                  </Button>
                  <Button variant="outline" className="flex-grow h-12 rounded-xl border-white/10 hover:bg-white/5 text-xs text-text-muted">
                     <Mail className="w-4 h-4 mr-2" />
                     Email
                  </Button>
               </div>
            </div>

            <p className="text-center text-[10px] text-text-muted mt-8 uppercase tracking-widest">
               No credit card required • Secure auth by Supabase
            </p>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
