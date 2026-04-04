'use client'

import { useEffect, useState, useMemo } from 'react'
import Link from 'next/link'
import { Navbar } from '@/components/landing/Navbar'
import { PredictedRoleCard } from '@/components/dashboard/PredictedRoleCard'
import { MatchSidebar, InternshipMode } from '@/components/dashboard/MatchSidebar'
import { MatchDetailPanel } from '@/components/dashboard/MatchDetailPanel'
import { TopInternshipMatches } from '@/components/dashboard/TopInternshipMatches'
import { useSession } from '@/hooks/useSession'
import { motion, AnimatePresence } from 'framer-motion'
import { Loader2 } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { Button } from '@/components/ui/button'
import { SkillPill } from '@/components/ui/SkillPill'
import { User, Sparkles, Mic, Route } from 'lucide-react'
import { AuthModal } from '@/components/ui/AuthModal'
import { ProjectSuggester } from '@/components/ProjectSuggester'
import { useRouter } from 'next/navigation'

type AnalysisMatch = {
  internship_id: string
  overall_pct: number
  required_match_pct: number
  preferred_match_pct: number
  semantic_fit_pct: number
  matched_skills: string[]
  missing_skills: string[]
  bonus_skills: string[]
  insight: string
  role_tag: string
  title: string
  company: string
  location: string | null
}

/** Avoid repeating the skill list in prose when pills already show them. */
function candidateNarrativeOnly(summary: string): string {
  if (!summary?.trim()) return ''
  const stripped = summary
    .replace(/^\s*Identified\s+\d+\s+skills?:[^.]*\.\s*/i, '')
    .replace(/\s+/g, ' ')
    .trim()
  return stripped || summary.trim()
}

export default function DashboardPage() {
  const { user, sessionId, isGuest } = useSession()
  const router = useRouter()
  const [matches, setMatches] = useState<any[]>([])
  const [profile, setProfile] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [isAuthOpen, setIsAuthOpen] = useState(false)

  const userId = user?.id || sessionId

  useEffect(() => {
    if (!userId) return

    const fetchData = async () => {
      setLoading(true)
      try {
        const [matchesRes, profileRes] = await Promise.all([
          fetch(`/api/matches?userId=${userId}`),
          fetch(`/api/profile?userId=${userId}`),
        ])

        if (!profileRes.ok) {
          setProfile(null)
          setMatches([])
          setLoading(false)
          return
        }

        const profileData = await profileRes.json()
        setProfile(profileData)

        const analysisMatches: AnalysisMatch[] = profileData.analysis_payload?.matches ?? []

        if (matchesRes.ok) {
          const matchesData = await matchesRes.json()

          const formattedMatches = (matchesData as any[])
            .filter((m: any) => m.internships?.id)
            .map((m: any) => {
              const id = m.internships?.id
              const meta = analysisMatches.find((x) => x.internship_id === id)
              const loc = m.internships?.location ?? ''
              const mode: InternshipMode = /hybrid/i.test(loc)
                ? 'Hybrid'
                : /remote/i.test(loc)
                  ? 'Remote'
                  : 'On-site'

              const scorePct = meta
                ? meta.overall_pct
                : Math.round((m.similarity_score ?? 0) * 100)

              return {
                id,
                company: m.internships?.company ?? '',
                role: m.internships?.title ?? '',
                mode,
                matchScore: Math.min(100, scorePct),
                logoColor: '#' + Math.floor(Math.random() * 16777215).toString(16),
                location: m.internships?.location ?? '',
                stipend: '—',
                duration: '—',
                applyUrl: '#',
                description: m.internships?.description ?? '',
                radarData: meta
                  ? [
                    { subject: 'Required Match', score: meta.required_match_pct, fullMark: 100 },
                    { subject: 'Preferred Match', score: meta.preferred_match_pct, fullMark: 100 },
                    { subject: 'Semantic Fit', score: meta.semantic_fit_pct, fullMark: 100 },
                  ]
                  : [
                    { subject: 'Skill Match', score: scorePct, fullMark: 100 },
                    { subject: 'Role Match', score: scorePct, fullMark: 100 },
                    { subject: 'Semantic Fit', score: scorePct, fullMark: 100 },
                  ],
                matchingSkills: meta?.matched_skills ?? [],
                missingSkills: meta?.missing_skills ?? m.skill_gaps ?? [],
                bonusSkills: meta?.bonus_skills ?? [],
                insight: meta?.insight ?? '',
                roleTag: meta?.role_tag ?? m.internships?.title,
              }
            })

          formattedMatches.sort((a, b) => b.matchScore - a.matchScore)
          const topFive = formattedMatches.slice(0, 5)
          setMatches(topFive)
          if (topFive.length > 0) setSelectedId(topFive[0].id)
          else setSelectedId(null)
        } else {
          setMatches([])
          setSelectedId(null)
        }
    } catch (err) {
      console.error('Data fetch error', err)
      setProfile(null)
      setMatches([])
    } finally {
      setLoading(false)
    }
    }

    fetchData()
  }, [userId])

  const selectedMatch = useMemo(() => {
    if (matches.length === 0) return undefined
    return matches.find((m) => m.id === selectedId) ?? matches[0]
  }, [matches, selectedId])

  const snapshotText = profile?.resume_summary
    ? candidateNarrativeOnly(profile.resume_summary)
    : ''

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4 text-primary">
        <Loader2 className="w-12 h-12 animate-spin" />
        <p className="text-sm font-medium animate-pulse">Loading your dashboard...</p>
      </div>
    )
  }

  if (!profile) {
    return (
      <main className="min-h-screen bg-background flex flex-col items-center justify-center gap-6 px-6">
        <Navbar />
        <p className="text-text-muted text-center max-w-md">
          No analysis found yet. Upload a resume to see your matches and roadmap.
        </p>
        <Button asChild className="rounded-full">
          <Link href="/upload">Upload resume</Link>
        </Button>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-background relative selection:bg-primary selection:text-white pb-20">
      <div className="fixed inset-0 z-[-1] pointer-events-none opacity-20">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(108,99,255,0.1),transparent)] blur-[100px]" />
        <div className="absolute top-0 right-0 w-full h-full bg-[url('/noise.svg')] opacity-10" />
      </div>

      <Navbar />

      <div className="container mx-auto px-6 pt-28 space-y-10">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Your Analysis Results</h1>
            {profile?.predicted_role && (
              <p className="mt-2 text-sm text-text-muted">
                Detected role profile:{' '}
                <span className="inline-flex items-center rounded-full bg-primary/15 border border-primary/30 px-3 py-1 text-primary font-semibold">
                  {profile.predicted_role}
                </span>
              </p>
            )}
          </div>
          <Button asChild variant="outline" className="rounded-full border-white/10">
            <Link href="/upload">← Analyze another resume</Link>
          </Button>
        </div>

        {(snapshotText || (profile.skills ?? []).length > 0) && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {snapshotText ? (
              <GlassCard className="border-white/5">
                <div className="flex items-center gap-2 text-xs font-bold text-primary uppercase tracking-widest mb-3">
                  <User className="w-4 h-4" />
                  Candidate snapshot
                </div>
                <p className="text-sm text-text-muted leading-relaxed">{snapshotText}</p>
              </GlassCard>
            ) : null}
            {(profile.skills ?? []).length > 0 ? (
              <GlassCard className="border-white/5">
                <div className="flex items-center gap-2 text-xs font-bold text-primary uppercase tracking-widest mb-3">
                  <Sparkles className="w-4 h-4" />
                  Detected skills
                </div>
                <div className="flex flex-wrap gap-2">
                  {(profile.skills ?? []).map((s: string) => (
                    <SkillPill key={s} skill={s} level="strong" />
                  ))}
                </div>
              </GlassCard>
            ) : null}
          </div>
        )}

        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <PredictedRoleCard
            role={profile?.predicted_role || `${profile?.experience_level ?? 'Software'} Developer`}
            confidence={profile?.role_confidence ?? 72}
            alternateRoles={profile?.alternate_roles ?? ['Full-Stack Developer', 'Software Engineer']}
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <TopInternshipMatches
            matches={matches}
            selectedId={selectedId}
            onSelect={(id) => setSelectedId(id)}
          />
        </motion.div>

        {matches.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-fit">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="lg:col-span-4"
            >
              <MatchSidebar
                matches={matches}
                selectedId={selectedId || ''}
                onSelect={setSelectedId}
              />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="lg:col-span-8 space-y-6"
            >
              <AnimatePresence mode="wait">
                {selectedMatch && (
                  <motion.div
                    key={selectedId}
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.4 }}
                    className="h-fit"
                  >
                    <MatchDetailPanel match={selectedMatch as any} />
                  </motion.div>
                )}
              </AnimatePresence>

              {selectedMatch && (
                <GlassCard className="border-primary/10">
                  <AuthModal 
                    isOpen={isAuthOpen} 
                    onClose={() => setIsAuthOpen(false)} 
                    initialMode="signin"
                    nextPath="/dashboard"
                  />
                  <h4 className="text-sm font-bold uppercase tracking-widest text-text-muted mb-2">
                    Learning roadmap
                  </h4>
                  <p className="text-xs text-text-muted mb-4">
                    Week-by-week plan from your <strong>missing skills</strong> for{' '}
                    <strong>{selectedMatch.role}</strong> at <strong>{selectedMatch.company}</strong>.
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <Button 
                      className="rounded-xl font-bold"
                      onClick={() => {
                        if (isGuest) {
                          setIsAuthOpen(true)
                        } else {
                          const qs = new URLSearchParams({
                            role: selectedMatch.role,
                            company: selectedMatch.company,
                          })
                          router.push(`/roadmap/${selectedMatch.id}?${qs.toString()}`)
                        }
                      }}
                    >
                      Open roadmap →
                    </Button>
                    <Button 
                      variant="outline" 
                      className="rounded-xl font-bold border-white/15"
                      onClick={() => {
                        if (isGuest) {
                          setIsAuthOpen(true)
                        } else {
                          router.push(`/interview/${selectedMatch.id}`)
                        }
                      }}
                    >
                      <Mic className="mr-2 w-4 h-4" />
                      Mock interview
                    </Button>
                  </div>
                </GlassCard>
              )}

              {selectedMatch && selectedMatch.missingSkills?.length > 0 && (
                <div className="space-y-2">
                  <ProjectSuggester
                    gapAnalysisId={selectedMatch.id}
                    skillGaps={selectedMatch.missingSkills}
                  />
                </div>
              )}
            </motion.div>
          </div>
        )}
      </div>
    </main>
  )
}

