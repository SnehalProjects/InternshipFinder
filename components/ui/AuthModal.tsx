'use client'

import { SupabaseAuthDialog } from '@/components/auth/SupabaseAuthDialog'

interface AuthModalProps {
  isOpen: boolean
  onClose: () => void
  message?: string
  initialMode?: 'signin' | 'signup'
  nextPath?: string
  onAuthenticated?: () => void
}

export function AuthModal({
  isOpen,
  onClose,
  message,
  initialMode = 'signin',
  nextPath,
  onAuthenticated,
}: AuthModalProps) {
  return (
    <SupabaseAuthDialog
      isOpen={isOpen}
      onClose={onClose}
      message={message}
      initialMode={initialMode}
      nextPath={nextPath}
      onAuthenticated={onAuthenticated}
    />
  )
}
