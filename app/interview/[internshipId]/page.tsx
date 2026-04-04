'use client'

import { Suspense, useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter, useParams } from 'next/navigation'
import { Loader2 } from 'lucide-react'
import { Navbar } from '@/components/landing/Navbar'
import { MockInterviewer } from '@/components/MockInterviewer'
import { Button } from '@/components/ui/button'
import { useSession } from '@/hooks/useSession'

type AnalysisMatch = {
  internship_id: string
  matched_skills: string[]
  missing_skills: string[]
  title: string
  company: string
}

function isUuid(s: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(s)
}

function skillsFromInternship(required: unknown): string[] {
  if (required == null) return []
  if (Array.isArray(required)) {
    return required
      .filter((x): x is string => typeof x === 'string' && x.trim() !== '')
      .map((s) => s.trim())
  }
  if (typeof required === 'string') {
    return required
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
  }
  return []
}

function buildSkillsList(
  meta: AnalysisMatch | undefined,
  requiredFromRow: string[],
  skillGaps: string[]
): string[] {
  const s = new Set<string>()
  for (const x of meta?.matched_skills ?? []) {
    if (typeof x === 'string' && x.trim()) s.add(x.trim())
  }
  for (const x of meta?.missing_skills ?? []) {
    if (typeof x === 'string' && x.trim()) s.add(x.trim())
  }
  for (const x of requiredFromRow) {
    if (x.trim()) s.add(x.trim())
  }
  for (const x of skillGaps) {
    if (typeof x === 'string' && x.trim()) s.add(x.trim())
  }
  if (s.size === 0) {
    s.add('Communication')
    s.add('Problem solving')
    s.add('Team collaboration')
  }
  return [...s]
}

function InterviewPageInner() {
  const params = useParams()
  const internshipId =
    typeof params?.internshipId === 'string'
      ? params.internshipId
      : Array.isArray(params?.internshipId)
        ? params.internshipId[0]
        : ''

  const { user, sessionId, isGuest, loading: authLoading } = useSession()
  const userId = user?.id || sessionId
  const router = useRouter()

  useEffect(() => {
    if (!authLoading && isGuest) {
      router.replace('/dashboard')
    }
  }, [isGuest, authLoading, router])

  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [jobTitle, setJobTitle] = useState('')
  const [companyName, setCompanyName] = useState('')
  const [skillsList, setSkillsList] = useState<string[]>([])

  useEffect(() => {
    if (!internshipId || !isUuid(internshipId)) {
      setLoading(false)
      setNotFound(true)
      return
    }
    if (!userId) {
      return
    }

    let cancelled = false

    const run = async () => {
      setLoading(true)
      setNotFound(false)
      try {
        const [profileRes, matchesRes] = await Promise.all([
          fetch(`/api/profile?userId=${userId}`),
          fetch(`/api/matches?userId=${userId}`),
        ])

        if (!profileRes.ok) {
          if (!cancelled) {
            setNotFound(true)
            setLoading(false)
          }
          return
        }

        const profileData = await profileRes.json()
        const analysisMatches: AnalysisMatch[] = profileData.analysis_payload?.matches ?? []
        const meta = analysisMatches.find((x) => x.internship_id === internshipId)

        let row: Record<string, unknown> | null = null
        if (matchesRes.ok) {
          const matchesData = (await matchesRes.json()) as unknown[]
          row =
            (matchesData.find((m: unknown) => {
              if (!m || typeof m !== 'object') return false
              const inv = (m as { internships?: { id?: string } }).internships
              return inv?.id === internshipId
            }) as Record<string, unknown> | null) ?? null
        }

        const inv = row?.internships as
          | { title?: string; company?: string; required_skills?: unknown }
          | undefined

        const title = (inv?.title || meta?.title || 'Role').trim() || 'Role'
        const company = (inv?.company || meta?.company || 'Company').trim() || 'Company'

        const requiredSkills = skillsFromInternship(inv?.required_skills)
        const gaps = Array.isArray(row?.skill_gaps)
          ? (row.skill_gaps as unknown[]).filter((g): g is string => typeof g === 'string')
          : []

        const skills = buildSkillsList(meta, requiredSkills, gaps)

        if (!cancelled) {
          setJobTitle(title)
          setCompanyName(company)
          setSkillsList(skills)
          if (!row && !meta) {
            setNotFound(true)
          }
        }
      } catch (e) {
        console.error(e)
        if (!cancelled) setNotFound(true)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void run()
    return () => {
      cancelled = true
    }
  }, [internshipId, userId])

  if (!internshipId || !isUuid(internshipId)) {
    return (
      <main className="min-h-screen bg-background pt-28 px-6">
        <Navbar />
        <p className="text-text-muted">Invalid interview link.</p>
        <Button asChild variant="outline" className="mt-4 rounded-xl">
          <Link href="/dashboard">Dashboard</Link>
        </Button>
      </main>
    )
  }

  if (authLoading || isGuest) {
    return (
      <main className="min-h-screen bg-background pt-28 px-6 flex flex-col items-center justify-center gap-4">
        <Navbar />
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <p className="text-sm text-text-muted">Checking access…</p>
      </main>
    )
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-background pt-28 px-6 flex flex-col items-center justify-center gap-4">
        <Navbar />
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
        <p className="text-sm text-text-muted">Loading match context…</p>
      </main>
    )
  }

  if (notFound) {
    return (
      <main className="min-h-screen bg-background pt-28 px-6">
        <Navbar />
        <p className="text-text-muted max-w-md">
          We could not find this internship in your current matches. Open the dashboard and select a
          match to start a mock interview.
        </p>
        <Button asChild className="mt-6 rounded-xl">
          <Link href="/dashboard">← Dashboard</Link>
        </Button>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-background relative selection:bg-primary selection:text-white pb-24">
      <div className="fixed inset-0 z-[-1] pointer-events-none opacity-20">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(108,99,255,0.08),transparent)] blur-[100px]" />
        <div className="absolute top-0 right-0 w-full h-full bg-[url('/noise.svg')] opacity-10" />
      </div>
      <Navbar />
      <div className="container mx-auto px-6 pt-28 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <Button asChild variant="ghost" className="text-text-muted w-fit -ml-2 rounded-xl">
            <Link href="/dashboard">
              <span className="mr-2">←</span> Dashboard
            </Link>
          </Button>
        </div>
        <MockInterviewer
          internshipId={internshipId}
          jobTitle={jobTitle}
          companyName={companyName}
          skillsList={skillsList}
          guestSessionId={user ? null : sessionId}
          isLoggedIn={Boolean(user)}
        />
      </div>
    </main>
  )
}

export default function InterviewPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background flex items-center justify-center text-primary">
          <Loader2 className="w-10 h-10 animate-spin" />
        </div>
      }
    >
      <InterviewPageInner />
    </Suspense>
  )
}
