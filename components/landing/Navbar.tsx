'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { useSession } from '@/hooks/useSession'
import { Button } from '@/components/ui/button'
import { CircuitBoard } from 'lucide-react'

export function Navbar() {
  const { user, isGuest } = useSession()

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
        {isGuest ? (
          <>
            <Button variant="ghost" className="text-text-primary">Log In</Button>
            <Button className="bg-primary hover:bg-primary/80 text-white shadow-[0_0_15px_rgba(108,99,255,0.4)]">
              Get Started
            </Button>
          </>
        ) : (
          <div className="flex items-center gap-3">
             <span className="text-sm text-text-muted">{user?.email}</span>
             <Button variant="outline" className="border-primary/30">Dashboard</Button>
          </div>
        )}
      </div>
    </motion.nav>
  )
}
