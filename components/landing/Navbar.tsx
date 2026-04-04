'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { useSession } from '@/hooks/useSession'
import { Button } from '@/components/ui/button'
import { AuthModal } from '@/components/ui/AuthModal'
import { CircuitBoard } from 'lucide-react'

export function Navbar() {
  const { user, isGuest, signOut } = useSession()
  const [authOpen, setAuthOpen] = useState(false)
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin')

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className="fixed top-0 left-0 right-0 z-50 px-6 py-4 flex items-center justify-between glass border-b border-white/10"
    >
      <Link href="/" className="flex items-center gap-2 group">
        <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center border border-primary/30 group-hover:bg-primary/40 transition-colors">
          <CircuitBoard className="text-primary w-6 h-6" />
        </div>
        <span className="font-bold text-xl tracking-tight bg-gradient-to-r from-text-primary to-text-muted bg-clip-text text-transparent">
          InternIQ
        </span>
      </Link>

      <div className="hidden md:flex items-center gap-8 text-sm font-medium text-text-muted">
        <Link href="#how-it-works" className="hover:text-text-primary transition-colors">How it Works</Link>
        <Link href="#features" className="hover:text-text-primary transition-colors">Features</Link>
        <Link href="#internships" className="hover:text-text-primary transition-colors">Internships</Link>
      </div>

      <div className="flex items-center gap-4">
        <AuthModal
          isOpen={authOpen}
          onClose={() => setAuthOpen(false)}
          initialMode={authMode}
          nextPath="/dashboard"
        />
        {isGuest ? (
          <>
            <Button
              type="button"
              variant="ghost"
              className="text-text-primary"
              onClick={() => {
                setAuthMode('signin')
                setAuthOpen(true)
              }}
            >
              Log In
            </Button>
            <Button
              type="button"
              className="bg-primary hover:bg-primary/80 text-white shadow-[0_0_15px_rgba(108,99,255,0.4)]"
              onClick={() => {
                setAuthMode('signup')
                setAuthOpen(true)
              }}
            >
              Get Started
            </Button>
          </>
        ) : (
          <div className="flex items-center gap-3">
            <span className="hidden sm:block text-sm text-text-muted max-w-[160px] truncate" title={user?.email ?? undefined}>
              {user?.email}
            </span>
            <Button asChild variant="outline" className="border-primary/30">
              <Link href="/dashboard">Dashboard</Link>
            </Button>
            <Button 
              variant="ghost" 
              className="text-text-muted hover:text-danger hover:bg-danger/5 border-danger/20 text-danger hover:border-danger/40 rounded-xl px-4"
              onClick={signOut}
            >
              Sign Out
            </Button>
          </div>
        )}
      </div>
    </motion.nav>
  )
}
