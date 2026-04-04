'use client'

import { useEffect, useMemo, useState } from 'react'
import { createBrowserClient } from '@supabase/ssr'
import { GlassCard } from '@/components/ui/GlassCard'
import { Button } from '@/components/ui/button'
import { SkillPill } from '@/components/ui/SkillPill'
import { clsx } from 'clsx'
import { useSession } from '@/hooks/useSession'
import { AuthModal } from '@/components/ui/AuthModal'

type Suggestion = {
  id: string
  project_title: string
  project_description: string
  skills_covered: string[]
  difficulty: 'beginner' | 'intermediate' | 'advanced'
  estimated_hours: number
  tech_stack: string[]
  github_template_url: string | null
}

export function ProjectSuggester({
  gapAnalysisId,
  skillGaps,
}: {
  gapAnalysisId: string
  skillGaps: string[]
}) {
  const { isGuest } = useSession()
  // Hide entirely if there are no gaps
  const hasGaps = (skillGaps ?? []).length > 0
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [suggestions, setSuggestions] = useState<Suggestion[]>([])
  const [isAuthOpen, setIsAuthOpen] = useState(false)

  const supabase = useMemo(
    () =>
      createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
      ),
    []
  )

  useEffect(() => {
    let mounted = true
    async function fetchExisting() {
      if (!gapAnalysisId || !hasGaps) return
      const { data, error } = await supabase
        .from('project_suggestions')
        .select('*')
        .eq('gap_analysis_id', gapAnalysisId)
        .order('created_at', { ascending: true })

      if (!mounted) return
      if (error) {
        // Fail silently here; we'll allow generating suggestions
        console.warn('Fetch suggestions error:', error.message)
        return
      }
      setSuggestions((data ?? []) as unknown as Suggestion[])
    }
    fetchExisting()
    return () => {
      mounted = false
    }
  }, [gapAnalysisId, hasGaps, supabase])

  async function handleSuggest() {
    if (isGuest) {
      setIsAuthOpen(true)
      return
    }
    setError(null)
    setLoading(true)
    try {
      const res = await fetch('/api/suggest-projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gap_analysis_id: gapAnalysisId,
          skill_gaps: skillGaps,
        }),
      })

      if (!res.ok) {
        const j = await res.json().catch(() => ({}))
        if (j?.error === 'no_skill_gaps') {
          setError('No skill gaps to address.')
        } else if (j?.error === 'unauthorized') {
          setError('Please sign in to generate project suggestions.')
        } else {
          setError('Could not generate suggestions.')
        }
        return
      }

      const rows = (await res.json()) as Suggestion[]
      setSuggestions(rows)
    } catch (e) {
      setError('AI request failed.')
    } finally {
      setLoading(false)
    }
  }

  if (!hasGaps) return null

  const difficultyColor = (d: Suggestion['difficulty']) =>
    clsx(
      'px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-widest border',
      d === 'beginner' && 'bg-green-500/10 text-green-400 border-green-500/30',
      d === 'intermediate' && 'bg-amber-500/10 text-amber-400 border-amber-500/30',
      d === 'advanced' && 'bg-red-500/10 text-red-400 border-red-500/30'
    )

  return (
    <div className="space-y-4">
      <AuthModal 
        isOpen={isAuthOpen} 
        onClose={() => setIsAuthOpen(false)} 
        initialMode="signin"
        nextPath="/dashboard"
      />
      {!suggestions.length ? (
        <div className="flex items-center justify-between">
          <div>
            <h4 className="text-sm font-bold uppercase tracking-widest text-text-muted">
              Suggested Projects to Build
            </h4>
            <p className="text-xs text-text-muted">
              Build these projects to close your skill gaps and strengthen your resume
            </p>
          </div>
          <Button
            onClick={handleSuggest}
            disabled={loading}
            className="rounded-xl font-bold"
          >
            {loading ? 'Generating…' : 'Suggest Projects'}
          </Button>
        </div>
      ) : (
        <div>
          <h4 className="text-sm font-bold uppercase tracking-widest text-text-muted mb-2">
            Suggested Projects to Build
          </h4>
          <p className="text-xs text-text-muted">
            Build these projects to close your skill gaps and strengthen your resume
          </p>
        </div>
      )}

      {error && (
        <GlassCard className="border-danger/20 bg-danger/5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-danger">{error}</p>
            <Button onClick={handleSuggest} variant="outline" className="rounded-xl">
              Try again
            </Button>
          </div>
        </GlassCard>
      )}

      {!!suggestions.length && (
        <div
          className="grid gap-4"
          style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))' }}
        >
          {suggestions.map((s) => (
            <GlassCard key={s.id} className="border-white/10">
              <div className="flex items-start justify-between mb-3">
                <h5 className="text-lg font-bold">{s.project_title}</h5>
                <span className={difficultyColor(s.difficulty)}>{s.difficulty}</span>
              </div>
              <p className="text-sm text-text-muted mb-4">{s.project_description}</p>

              <div className="mb-3">
                <div className="text-[10px] font-bold uppercase tracking-widest text-text-muted mb-2">
                  Skills covered
                </div>
                <div className="flex flex-wrap gap-2">
                  {s.skills_covered.map((sk) => (
                    <SkillPill key={sk} skill={sk} level="learning" />
                  ))}
                </div>
              </div>

              <div className="mb-3">
                <div className="text-[10px] font-bold uppercase tracking-widest text-text-muted mb-2">
                  Estimated hours
                </div>
                <div className="text-sm font-semibold">~{s.estimated_hours} hrs</div>
              </div>

              <div className="mb-4">
                <div className="text-[10px] font-bold uppercase tracking-widest text-text-muted mb-2">
                  Tech stack
                </div>
                <div className="flex flex-wrap gap-2">
                  {s.tech_stack.map((t) => (
                    <span
                      key={t}
                      className="px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest bg-white/5 border border-white/10 text-text-muted"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              {s.github_template_url && (
                <Button
                  asChild
                  variant="outline"
                  className="rounded-xl w-full font-bold"
                >
                  <a href={s.github_template_url} target="_blank" rel="noreferrer">
                    View Template
                  </a>
                </Button>
              )}
            </GlassCard>
          ))}
        </div>
      )}
    </div>
  )
}

