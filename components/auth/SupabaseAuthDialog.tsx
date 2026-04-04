'use client'

import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { createBrowserClient } from '@supabase/ssr'
import { X, Globe, Loader2, Lock } from 'lucide-react'
import { Button } from '@/components/ui/button'

export interface SupabaseAuthDialogProps {
  isOpen: boolean
  onClose: () => void
  message?: string
  initialMode?: 'signin' | 'signup'
  /** Post-login redirect (OAuth + magic links). Default `/dashboard`. */
  nextPath?: string
  onAuthenticated?: () => void
}

function safeInternalPath(path: string | undefined): string {
  if (!path || !path.startsWith('/') || path.startsWith('//')) return '/dashboard'
  return path
}

export function SupabaseAuthDialog({
  isOpen,
  onClose,
  message,
  initialMode = 'signin',
  nextPath = '/dashboard',
  onAuthenticated,
}: SupabaseAuthDialogProps) {
  const [mode, setMode] = useState<'signin' | 'signup'>(initialMode)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [info, setInfo] = useState<string | null>(null)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const supabase = useMemo(
    () =>
      createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
      ),
    []
  )

  const resolvedNext = safeInternalPath(nextPath)

  useEffect(() => {
    if (!isOpen) return
    setMode(initialMode)
    setEmail('')
    setPassword('')
    setError(null)
    setInfo(null)
  }, [isOpen, initialMode])

  const validate = (): string | null => {
    const e = email.trim()
    if (!e) return 'Enter your email address.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) return 'Enter a valid email address.'
    if (password.length < 6) return 'Password must be at least 6 characters.'
    return null
  }

  const handleEmailAuth = async () => {
    setError(null)
    setInfo(null)
    const v = validate()
    if (v) {
      setError(v)
      return
    }
    setLoading(true)
    try {
      const origin = window.location.origin
      const redirect = `${origin}/auth/callback?next=${encodeURIComponent(resolvedNext)}`

      if (mode === 'signup') {
        const { data, error: signErr } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { emailRedirectTo: redirect },
        })
        if (signErr) {
          setError(signErr.message)
          return
        }
        if (data.user?.identities?.length === 0) {
          setError('This email is already registered. Try signing in instead.')
          return
        }
        if (data.session) {
          onAuthenticated?.()
          onClose()
        } else {
          setInfo('Check your inbox to confirm your email, then sign in.')
        }
      } else {
        const { error: signErr } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        })
        if (signErr) {
          setError(signErr.message === 'Invalid login credentials' ? 'Wrong email or password.' : signErr.message)
          return
        }
        onAuthenticated?.()
        onClose()
      }
    } finally {
      setLoading(false)
    }
  }

  const handleOAuth = async (provider: 'google' | 'github') => {
    setError(null)
    setInfo(null)
    setLoading(true)
    try {
      const origin = window.location.origin
      const { error: oErr } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: `${origin}/auth/callback?next=${encodeURIComponent(resolvedNext)}`,
        },
      })
      if (oErr) setError(oErr.message)
    } finally {
      setLoading(false)
    }
  }

  const dialog = (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-background/90 backdrop-blur-md z-[10000] cursor-pointer isolate"
            aria-hidden
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="auth-dialog-title"
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 16 }}
            className="fixed left-1/2 top-1/2 z-[10001] w-[min(100vw-1.5rem,28rem)] max-h-[min(90dvh,40rem)] -translate-x-1/2 -translate-y-1/2 overflow-y-auto overscroll-contain p-5 sm:p-8 glass rounded-[1.75rem] sm:rounded-[2.5rem] border-primary/20 shadow-[0_0_50px_rgba(108,99,255,0.2)] [isolation:isolate]"
          >
            <button
              type="button"
              onClick={onClose}
              className="absolute top-6 right-6 p-2 rounded-full hover:bg-white/5 text-text-muted transition-colors"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center mb-8">
              <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-6 border border-primary/20">
                <Lock className="w-8 h-8 text-primary" />
              </div>
              <h2 id="auth-dialog-title" className="text-2xl md:text-3xl font-bold mb-3 tracking-tight">
                {mode === 'signup' ? 'Create account' : 'Sign in'}
              </h2>
              <p className="text-text-muted text-sm px-2 leading-relaxed">
                {message ||
                  'Save matches, roadmaps, and progress with a free account.'}
              </p>
            </div>

            {error && (
              <p className="mb-4 text-sm text-danger rounded-xl border border-danger/30 bg-danger/10 px-4 py-3" role="alert">
                {error}
              </p>
            )}
            {info && (
              <p className="mb-4 text-sm text-success rounded-xl border border-success/30 bg-success/10 px-4 py-3">
                {info}
              </p>
            )}

            <div className="space-y-4">
              <Button
                type="button"
                disabled={loading}
                onClick={() => handleOAuth('google')}
                className="w-full h-12 bg-white text-black hover:bg-white/90 rounded-xl text-sm font-bold flex items-center justify-center gap-3"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Globe className="w-4 h-4" />}
                Continue with Google
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={loading}
                onClick={() => handleOAuth('github')}
                className="w-full h-12 rounded-xl border-white/10 hover:bg-white/5 text-sm font-semibold flex items-center justify-center gap-2"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                  <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                </svg>
                Continue with GitHub
              </Button>

              <div className="flex items-center gap-4 py-2">
                <div className="h-px bg-white/10 flex-grow" />
                <span className="text-[10px] uppercase tracking-widest text-text-muted">or email</span>
                <div className="h-px bg-white/10 flex-grow" />
              </div>

              <div className="space-y-3">
                <div className="space-y-1.5">
                  <label htmlFor="auth-email" className="text-[10px] font-bold text-text-muted uppercase tracking-widest ml-1">
                    Email
                  </label>
                  <input
                    id="auth-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(ev) => setEmail(ev.target.value)}
                    placeholder="you@example.com"
                    className="w-full h-12 bg-white/5 border border-white/10 rounded-xl px-4 text-sm focus:outline-none focus:border-primary/40 transition-colors"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="auth-password" className="text-[10px] font-bold text-text-muted uppercase tracking-widest ml-1">
                    Password
                  </label>
                  <input
                    id="auth-password"
                    type="password"
                    autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                    value={password}
                    onChange={(ev) => setPassword(ev.target.value)}
                    placeholder="At least 6 characters"
                    className="w-full h-12 bg-white/5 border border-white/10 rounded-xl px-4 text-sm focus:outline-none focus:border-primary/40 transition-colors"
                  />
                </div>
              </div>

              <Button
                type="button"
                disabled={loading}
                onClick={handleEmailAuth}
                className="w-full h-14 bg-primary hover:bg-primary/80 text-white rounded-2xl text-lg font-bold shadow-lg shadow-primary/20 flex items-center justify-center gap-2"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : null}
                {mode === 'signup' ? 'Create account' : 'Sign in'}
              </Button>

              <button
                type="button"
                onClick={() => {
                  setMode((m) => (m === 'signup' ? 'signin' : 'signup'))
                  setError(null)
                  setInfo(null)
                }}
                className="w-full text-center text-xs text-text-muted hover:text-primary transition-colors"
              >
                {mode === 'signup' ? 'Already have an account? Sign in' : 'Need an account? Sign up'}
              </button>
            </div>

            <p className="text-center text-[10px] text-text-muted mt-8 uppercase tracking-widest">
              Secured with Supabase Auth
            </p>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )

  if (!mounted) return null
  return createPortal(dialog, document.body)
}
