'use client'

import { Suspense } from 'react'
import { useEffect } from 'react'
import { useRouter, useParams, useSearchParams } from 'next/navigation'
import { Navbar } from '@/components/landing/Navbar'
import { RoadmapScreen } from '@/components/roadmap/RoadmapScreen'
import { useSession } from '@/hooks/useSession'

function RoadmapPageInner() {
  const { isGuest, loading } = useSession()
  const router = useRouter()
  const params = useParams()
  const search = useSearchParams()

  useEffect(() => {
    if (!loading && isGuest) {
      router.replace('/dashboard')
    }
  }, [isGuest, loading, router])

  const id = typeof params?.id === 'string' ? params.id : Array.isArray(params?.id) ? params.id[0] : ''
  const roleLabel = search.get('role') || 'this internship'
  const companyLabel = search.get('company') || ''

  if (loading || isGuest) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center text-primary">
        Checking access…
      </div>
    )
  }

  if (!id) {
    return (
      <main className="min-h-screen bg-background pt-28 px-6">
        <Navbar />
        <p className="text-text-muted">Invalid roadmap link.</p>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-background relative selection:bg-primary selection:text-white">
      <div className="fixed inset-0 z-[-1] pointer-events-none opacity-20">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(108,99,255,0.08),transparent)] blur-[100px]" />
        <div className="absolute top-0 right-0 w-full h-full bg-[url('/noise.svg')] opacity-10" />
      </div>
      <Navbar />
      <RoadmapScreen matchId={id} roleLabel={roleLabel} companyLabel={companyLabel} />
    </main>
  )
}

export default function RoadmapPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background flex items-center justify-center text-primary">
          Loading…
        </div>
      }
    >
      <RoadmapPageInner />
    </Suspense>
  )
}
