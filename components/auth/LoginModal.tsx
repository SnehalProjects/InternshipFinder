'use client'

import { SupabaseAuthDialog } from './SupabaseAuthDialog'

interface LoginModalProps {
  isOpen: boolean
  onClose: () => void
  message?: string
  /** Where OAuth/email confirmation should return (must start with `/`). */
  nextPath?: string
  onAuthenticated?: () => void
}

export function LoginModal({ isOpen, onClose, message, nextPath, onAuthenticated }: LoginModalProps) {
  return (
    <SupabaseAuthDialog
      isOpen={isOpen}
      onClose={onClose}
      message={message}
      initialMode="signin"
      nextPath={nextPath}
      onAuthenticated={onAuthenticated}
    />
  )
}
