'use client'

export function getSessionId() {
  if (typeof window === 'undefined') return null
  let id = localStorage.getItem('interniq_session_id')
  if (!id) {
    id = crypto.randomUUID()
    localStorage.setItem('interniq_session_id', id)
  }
  return id
}
