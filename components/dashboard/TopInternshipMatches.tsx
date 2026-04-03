'use client'

import { Building2, MapPin } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { cn } from '@/lib/utils'
import type { Match } from '@/components/dashboard/MatchSidebar'

export type EnrichedMatch = Match & {
  role: string
  location?: string
  missingSkills?: string[]
  roleTag?: string
  insight?: string
}

type Props = {
  matches: EnrichedMatch[]
  onSelect?: (id: string) => void
  selectedId?: string | null
}

/** Up to 5 cards — parent should pass pre-sorted top matches from Supabase pipeline. */
export function TopInternshipMatches({ matches, onSelect, selectedId }: Props) {
  const top = [...matches].sort((a, b) => b.matchScore - a.matchScore).slice(0, 5)
  if (top.length === 0) {
    return (
      <GlassCard className="border-white/10 bg-white/[0.02]">
        <h2 className="text-lg font-bold tracking-tight mb-2">Top internship matches</h2>
        <p className="text-sm text-text-muted">
          No match found. Your resume was analyzed, but nothing in the internship dataset cleared the similarity
          threshold yet. Add or embed internships in Supabase, then analyze again.
        </p>
      </GlassCard>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <h2 className="text-lg md:text-xl font-bold tracking-tight">Top internship matches</h2>
        <p className="text-xs text-text-muted">Best 5 from your resume vs Supabase internships</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        {top.map((m, i) => (
          <button
            key={m.id}
            type="button"
            onClick={() => onSelect?.(m.id)}
            className={cn(
              'text-left rounded-2xl transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50',
              onSelect && 'cursor-pointer hover:scale-[1.02]'
            )}
          >
            <GlassCard
              className={cn(
                'h-full border-white/5 p-4 flex flex-col gap-3',
                selectedId === m.id && 'border-primary/40 bg-primary/[0.06] shadow-[0_0_24px_rgba(108,99,255,0.12)]'
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/15 text-xs font-bold text-primary border border-primary/25">
                  #{i + 1}
                </span>
                <span className="text-2xl font-bold tabular-nums text-success">{m.matchScore}%</span>
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-text-muted mb-1">
                  <Building2 className="w-3.5 h-3.5 shrink-0 text-primary/80" />
                  <span className="text-[10px] font-bold uppercase tracking-wider">Company</span>
                </div>
                <p className="text-base font-bold text-text-primary leading-snug line-clamp-2 break-words">
                  {m.company}
                </p>
              </div>

              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-wider text-text-muted mb-0.5">Role</p>
                <p className="text-sm font-medium text-primary/95 line-clamp-2">{m.role}</p>
                {m.roleTag && m.roleTag !== m.role && (
                  <span className="inline-block mt-1.5 text-[10px] px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-text-muted">
                    {m.roleTag}
                  </span>
                )}
              </div>

              {m.location ? (
                <div className="flex items-center gap-1.5 text-xs text-text-muted">
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  <span className="line-clamp-1">{m.location}</span>
                </div>
              ) : null}

              {m.missingSkills && m.missingSkills.length > 0 && (
                <div className="pt-2 border-t border-white/5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-danger/90 mb-1.5">
                    Missing skills
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {m.missingSkills.slice(0, 4).map((s) => (
                      <span
                        key={s}
                        className="text-[10px] px-2 py-0.5 rounded-md bg-danger/10 border border-danger/20 text-danger/95"
                      >
                        {s}
                      </span>
                    ))}
                    {m.missingSkills.length > 4 && (
                      <span className="text-[10px] text-text-muted">+{m.missingSkills.length - 4}</span>
                    )}
                  </div>
                </div>
              )}
            </GlassCard>
          </button>
        ))}
      </div>
    </div>
  )
}
