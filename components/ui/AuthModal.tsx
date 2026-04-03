'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { X, Lock, LogIn, Github, Mail, Globe } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useState } from 'react'

interface AuthModalProps {
  isOpen: boolean
  onClose: () => void
  message?: string
}

export function AuthModal({ isOpen, onClose, message }: AuthModalProps) {
  const [isSignUp, setIsSignUp] = useState(false)

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-background/80 backdrop-blur-xl z-[100] cursor-pointer"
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

            <div className="text-center mb-8">
               <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4 border border-primary/20">
                  <div className="font-bold text-xl text-primary tracking-tighter">IQ</div>
               </div>
               <h2 className="text-3xl font-bold mb-2 tracking-tight">
                  {isSignUp ? "Create Account" : "Save Your Progress"}
               </h2>
               <p className="text-text-muted text-xs px-6 leading-relaxed">
                  {message || "Sign in to generate your roadmap, track your learning, and download your plan."}
               </p>
            </div>

            <div className="space-y-6">
               <Button className="w-full h-12 bg-white text-black hover:bg-white/90 rounded-xl text-sm font-bold flex items-center justify-center gap-3 shadow-lg transition-all transform hover:scale-[1.02]">
                  <Globe className="w-4 h-4" />
                  Sign in with Google
               </Button>
               
               <div className="flex items-center gap-4">
                  <div className="h-px bg-white/10 flex-grow" />
                  <span className="text-[10px] uppercase tracking-widest text-text-muted">or</span>
                  <div className="h-px bg-white/10 flex-grow" />
               </div>

               <div className="space-y-3">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-text-muted uppercase tracking-widest ml-1">Email Address</label>
                    <input 
                      type="email" 
                      placeholder="name@example.com"
                      className="w-full h-12 bg-white/5 border border-white/10 rounded-xl px-4 text-sm focus:outline-none focus:border-primary/40 transition-colors"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-text-muted uppercase tracking-widest ml-1">Password</label>
                    <input 
                      type="password" 
                      placeholder="••••••••"
                      className="w-full h-12 bg-white/5 border border-white/10 rounded-xl px-4 text-sm focus:outline-none focus:border-primary/40 transition-colors"
                    />
                  </div>
               </div>

               <Button className="w-full h-14 bg-primary hover:bg-primary/80 text-white rounded-2xl text-lg font-bold shadow-lg shadow-primary/20 transition-all">
                  {isSignUp ? "Create My Account" : "Sign In"}
               </Button>

               <button 
                  onClick={() => setIsSignUp(!isSignUp)}
                  className="w-full text-center text-xs text-text-muted hover:text-primary transition-colors"
               >
                  {isSignUp ? "Already have an account? Sign In" : "Don't have an account? Sign Up"}
               </button>
            </div>

            <p className="text-center text-[9px] text-text-muted mt-8 uppercase tracking-widest leading-loose">
               By continuing, you agree to our <br /> Terms of Service & Privacy Policy
            </p>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
