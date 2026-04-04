'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { WeekCard, type Week } from '@/components/roadmap/WeekCard'
import { WeekCarousel } from '@/components/roadmap/WeekCarousel'
import { RoadmapHelpPanel } from '@/components/roadmap/RoadmapHelpPanel'
import { useSession } from '@/hooks/useSession'
import { guidelineForWeek, keyPointsForWeek } from '@/lib/roadmap/week-copy'
import { GlassCard } from '@/components/ui/GlassCard'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Loader2, RefreshCw, Target, Sparkles } from 'lucide-react'
import type { RoadmapWeek } from '@/lib/roadmap/types'
import Link from 'next/link'

function toDisplayWeeks(weeks: RoadmapWeek[], weeklyTargetHours: number): Week[] {
  const firstOpen = weeks.findIndex((x) => !x.completed)
  return weeks.map((w, idx) => {
    let status: Week['status']
    if (w.completed) status = 'completed'
    else if (firstOpen === idx) status = 'current'
    else status = 'upcoming'
    const focus = w.skills.slice(0, 2).join(' · ')
    const title =
      w.skills.length > 2 ? `Week ${w.week}: ${focus}…` : `Week ${w.week}${focus ? `: ${focus}` : ''}`
    return {
      weekNumber: w.week,
      title,
      description: w.project,
      skills: w.skills,
      status,
      contentHours: w.hours,
      weeklyTargetHours,
      guideline: w.guideline ?? guidelineForWeek(w.skills),
      keyPoints: w.key_points && w.key_points.length > 0 ? w.key_points : keyPointsForWeek(w.skills),
      resources: w.resources.map((r) => ({
        title: r.title,
        url: r.url,
        kind: r.type === 'youtube' ? ('youtube' as const) : ('website' as const),
        sourceLabel: r.type === 'youtube' ? 'YouTube' : 'Website / docs',
      })),
    }
  })
}

export function RoadmapScreen({
  matchId,
  roleLabel,
  companyLabel,
}: {
  matchId: string
  roleLabel: string
  companyLabel: string
}) {
  const { user, sessionId } = useSession()
  const [hours, setHours] = useState(10)
  const [savedHours, setSavedHours] = useState<number | null>(null)
  const [weeks, setWeeks] = useState<RoadmapWeek[]>([])
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)
  const [patching, setPatching] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [info, setInfo] = useState<string | null>(null)

  const loadSaved = useCallback(async () => {
    if (!matchId) return
    if (!user && !sessionId) {
      setLoading(false)
      setWeeks([])
      return
    }
    setLoading(true)
    setError(null)
    try {
      const gq = user ? '' : `&session_id=${encodeURIComponent(sessionId ?? '')}`
      const res = await fetch(`/api/roadmap?match_id=${encodeURIComponent(matchId)}${gq}`)
      if (!res.ok) {
        const j = await res.json().catch(() => ({}))
        throw new Error(j.error || 'Failed to load roadmap')
      }
      const data = await res.json()
      if (data?.weeks?.length) {
        setWeeks(data.weeks as RoadmapWeek[])
        const hpw = Number(data.hours_per_week)
        if (Number.isFinite(hpw)) {
          setHours(hpw)
          setSavedHours(hpw)
        }
      } else {
        setWeeks([])
        setSavedHours(null)
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Load failed')
    } finally {
      setLoading(false)
    }
  }, [matchId, user, sessionId])

  useEffect(() => {
    loadSaved()
  }, [loadSaved])

  const displayWeeks = useMemo(() => toDisplayWeeks(weeks, hours), [weeks, hours])

  const progressPct = useMemo(() => {
    if (weeks.length === 0) return 0
    const done = weeks.filter((w) => w.completed).length
    return Math.round((done / weeks.length) * 100)
  }, [weeks])

  const hoursDirty = savedHours !== null && hours !== savedHours

  async function generateRoadmap() {
    if (!user && !sessionId) {
      setError('Sign in or use guest analysis (session) to generate a roadmap.')
      return
    }
    setGenerating(true)
    setError(null)
    setInfo(null)
    try {
      const res = await fetch('/api/roadmap/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          match_id: matchId,
          hours_per_week: hours,
          session_id: user ? undefined : sessionId,
        }),
      })
      const j = await res.json().catch(() => ({}))
      if (res.status === 422 && j.error === 'no_missing_skills') {
        setWeeks([])
        setError(j.message || 'No missing skills for this internship.')
        return
      }
      if (res.status === 404 && j.error === 'match_not_found') {
        setWeeks([])
        setError(j.message || 'No match data for this internship.')
        return
      }
      if (!res.ok) {
        throw new Error(j.error || j.message || 'Generate failed')
      }
      const next = (j.weeks ?? j.roadmap?.weeks) as RoadmapWeek[] | undefined
      if (next?.length) {
        setWeeks(next)
        setSavedHours(hours)
        setInfo('Roadmap updated.')
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Generate failed')
    } finally {
      setGenerating(false)
    }
  }

  async function handleWeekCompleteChange(weekNumber: number, completed: boolean) {
    if (!user && !sessionId) return
    setPatching(weekNumber)
    setError(null)
    try {
      const res = await fetch('/api/roadmap', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          match_id: matchId,
          week: weekNumber,
          completed,
          session_id: user ? undefined : sessionId,
        }),
      })
      const j = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(j.error || 'Could not save progress')
      const next = j.weeks as RoadmapWeek[] | undefined
      if (next?.length) setWeeks(next)
      else {
        setWeeks((prev) => prev.map((w) => (w.week === weekNumber ? { ...w, completed } : w)))
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Save failed')
    } finally {
      setPatching(null)
    }
  }

  return (
    <div className="container mx-auto px-4 sm:px-6 pt-24 sm:pt-28 pb-32">
      <div className="flex flex-col lg:flex-row justify-between items-start gap-8 mb-12 sm:mb-16">
        <div className="space-y-4 w-full min-w-0">
          <button
            type="button"
            onClick={() => window.history.back()}
            className="flex items-center gap-2 text-xs font-bold text-text-muted hover:text-primary transition-colors uppercase tracking-widest"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            Back
          </button>
          <Link
            href="/dashboard"
            className="block text-xs text-primary/80 hover:text-primary font-semibold"
          >
            ← Dashboard
          </Link>
          <h1 className="text-3xl sm:text-4xl md:text-6xl font-bold tracking-tight break-words">
            Your skill roadmap
          </h1>
          <p className="text-text-muted text-base sm:text-lg max-w-xl font-medium break-words">
            Close gaps for{' '}
            <span className="text-white">{roleLabel || 'this role'}</span>
            {companyLabel ? (
              <>
                {' '}
                at <span className="text-white">{companyLabel}</span>
              </>
            ) : null}
            .
          </p>
        </div>

        <GlassCard className="border-white/5 w-full lg:w-80 shrink-0 shadow-2xl p-5 sm:p-6">
          <div className="flex justify-between items-center mb-4 gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Target className="w-4 h-4 text-primary shrink-0" />
              <span className="text-xs font-bold text-text-muted uppercase truncate">Progress</span>
            </div>
            <span className="text-sm font-black text-primary font-mono shrink-0">{progressPct}%</span>
          </div>
          <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden border border-white/5 mb-6">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progressPct}%` }}
              transition={{ duration: 0.6 }}
              className="h-full bg-primary shadow-[0_0_15px_rgba(108,99,255,0.5)]"
            />
          </div>

          <label className="text-[10px] font-bold text-text-muted uppercase tracking-widest block mb-2">
            Hours per week
          </label>
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-4">
            <input
              type="range"
              min={2}
              max={40}
              step={1}
              value={hours}
              onChange={(e) => setHours(Number(e.target.value))}
              className="w-full accent-primary"
            />
            <span className="text-sm font-mono text-white tabular-nums w-12 text-center">{hours}h</span>
          </div>
          <p className="text-[10px] text-text-muted mb-4 leading-relaxed">
            {hoursDirty
              ? 'Hours differ from your saved plan. Regenerate to reshuffle weeks.'
              : 'Rule-based plan from your missing skills (no AI APIs).'}
            <br />
            <span className="text-text-muted/90">
              Week cards show <strong>two numbers</strong>: your weekly <strong>target</strong> (this slider) and{' '}
              <strong>~Xh content</strong> (sum of skill estimates in that week — often lower than the cap).
            </span>
          </p>
          <Button
            type="button"
            disabled={generating || (!user && !sessionId)}
            onClick={generateRoadmap}
            className="w-full h-12 rounded-xl font-bold gap-2"
          >
            {generating ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <RefreshCw className="w-4 h-4" />
            )}
            {weeks.length ? 'Regenerate roadmap' : 'Generate roadmap'}
          </Button>
        </GlassCard>
      </div>

      {loading && (
        <div className="flex justify-center py-20 text-primary">
          <Loader2 className="w-10 h-10 animate-spin" />
        </div>
      )}

      {!loading && error && (
        <GlassCard className="border-danger/20 mb-8 p-6">
          <p className="text-sm text-danger mb-4">{error}</p>
          <Button type="button" variant="outline" onClick={() => loadSaved()} className="rounded-xl">
            Retry load
          </Button>
        </GlassCard>
      )}

      {info && !error && (
        <p className="text-xs text-success mb-6 px-1">{info}</p>
      )}

      {!loading && !weeks.length && !error && (
        <GlassCard className="border-white/10 p-8 text-center">
          <p className="text-text-muted text-sm mb-4">
            Set your weekly hours, then generate a week-by-week plan with resources and mini projects.
          </p>
          {!user && !sessionId && (
            <p className="text-xs text-warning">Upload a resume first so we have a guest session.</p>
          )}
        </GlassCard>
      )}

      {!loading && weeks.length > 0 && (
        <div className="max-w-5xl mx-auto">
          {displayWeeks.length === 1 ? (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-xl mx-auto"
            >
              <WeekCard
                week={displayWeeks[0]}
                busy={patching === displayWeeks[0].weekNumber}
                onCompleteChange={handleWeekCompleteChange}
              />
            </motion.div>
          ) : (
            <WeekCarousel
              items={displayWeeks.map((week) => (
                <WeekCard
                  key={week.weekNumber}
                  week={week}
                  busy={patching === week.weekNumber}
                  onCompleteChange={handleWeekCompleteChange}
                />
              ))}
            />
          )}
        </div>
      )}

      <RoadmapHelpPanel />

      {!loading && progressPct === 100 && weeks.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-20 text-center glass p-8 sm:p-12 rounded-[2rem] sm:rounded-[3rem] border-success/30 max-w-2xl mx-auto shadow-[0_0_50px_rgba(0,230,118,0.1)]"
        >
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-success/10 flex items-center justify-center mx-auto mb-6 border border-success/20">
            <Sparkles className="w-8 h-8 sm:w-10 sm:h-10 text-success" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold mb-4">All weeks complete</h2>
          <p className="text-text-muted mb-8 leading-relaxed text-sm sm:text-base">
            Nice work. Revisit the dashboard to refresh matches or apply to internships.
          </p>
          <Button asChild className="h-12 sm:h-14 px-8 sm:px-12 bg-success text-white rounded-2xl font-bold">
            <Link href="/dashboard">Back to dashboard</Link>
          </Button>
        </motion.div>
      )}
    </div>
  )
}
