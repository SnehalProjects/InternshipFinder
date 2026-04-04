'use client'

import { useEffect, useState } from 'react'
import { createBrowserClient } from '@supabase/ssr'

export function useSession() {
    const [sessionId, setSessionId] = useState<string | null>(null)
    const [user, setUser] = useState<any>(null)
    const [loading, setLoading] = useState(true)
    const supabase = createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    )

    useEffect(() => {
        // Handle User Session (Auth)
        const getSession = async () => {
            setLoading(true)
            try {
                const { data: { session } } = await supabase.auth.getSession()
                setUser(session?.user ?? null)
            } finally {
                setLoading(false)
            }
        }
        getSession()

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setUser(session?.user ?? null)
            setLoading(false)
        })

        // Handle Guest Session (ID)
        let id = localStorage.getItem('interniq_session_id')
        if (!id) {
            id = crypto.randomUUID()
            localStorage.setItem('interniq_session_id', id)
        }
        setSessionId(id)

        return () => subscription.unsubscribe()
    }, [supabase])

    const isGuest = !user

    const signOut = async () => {
        await supabase.auth.signOut()
        setUser(null)
        window.location.href = '/'
    }

    return {
        user,
        sessionId,
        isGuest,
        loading,
        signOut,
    }
}
