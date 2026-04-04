'use client'

import { GlassCard } from '@/components/ui/GlassCard'
import { Button } from '@/components/ui/button'
import {
  BookOpen,
  CheckCircle2,
  Circle,
  Clock,
  ExternalLink,
  Globe,
  ListChecks,
  Loader2,
  Sparkles,
  PlayCircle,
} from 'lucide-react'
import { cn } from '@/lib/utils'

export interface ResourceItem {
  title: string
  url: string
  /** Short label for the chip */
  sourceLabel: string
  kind: 'youtube' | 'website'
}

export interface Week {
  weekNumber: number
  title: string
  description: string
  skills: string[]
  status: 'completed' | 'current' | 'upcoming'
  /** Estimated hours for skills bundled this week (not the same as weekly target). */
  contentHours: number
  /** Weekly budget from roadmap settings (slider / saved plan). */
  weeklyTargetHours: number
  guideline: string
  keyPoints: string[]
  resources: ResourceItem[]
}

interface WeekCardProps {
  week: Week
  busy?: boolean
  onCompleteChange: (weekNumber: number, completed: boolean) => void
}

export function WeekCard({ week, busy, onCompleteChange }: WeekCardProps) {
  return (
    <GlassCard
      className={cn(
        'border-white/5 transition-all duration-500 h-full',
        week.status === 'current' && 'border-primary/40 shadow-[0_0_30px_rgba(108,99,255,0.12)]',
        week.status === 'completed' && 'opacity-95'
      )}
    >
      <div className="flex flex-col gap-6 min-w-0 p-1">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            <span
              className={cn(
                'px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wide',
                week.status === 'completed' && 'bg-success/10 text-success border border-success/25',
                week.status === 'current' && 'bg-primary/20 text-primary border border-primary/35',
                week.status === 'upcoming' && 'bg-white/5 text-text-muted border border-white/10'
              )}
            >
              Week {week.weekNumber} · {week.status}
            </span>
            <span className="px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase border border-primary/30 bg-primary/10 text-primary flex items-center gap-1.5">
              <Clock className="w-3 h-3" />
              Target ≤{week.weeklyTargetHours}h/wk
            </span>
            <span className="px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase border border-white/15 bg-white/5 text-text-muted flex items-center gap-1.5">
              <Sparkles className="w-3 h-3 text-secondary" />
              ~{week.contentHours}h content
            </span>
          </div>
        </div>

        <div>
          <h3 className="text-xl sm:text-2xl font-bold break-words mb-1">{week.title}</h3>
          <p className="text-[11px] text-text-muted leading-snug">
            “Content hours” add up skill estimates in this week. Your slider is the <strong>weekly cap</strong> when we
            pack skills — leftover time is for practice and repeats.
          </p>
        </div>

        {week.skills.length > 0 && (
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-text-muted mb-2">Skills this week</p>
            <div className="flex flex-wrap gap-2">
              {week.skills.map((s) => (
                <span
                  key={s}
                  className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-white/[0.06] border border-white/10 text-text-primary"
                >
                  {s}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-2">
          <p className="text-[10px] font-bold uppercase tracking-widest text-primary flex items-center gap-2">
            <BookOpen className="w-3.5 h-3.5" />
            Guideline
          </p>
          <p className="text-sm text-text-muted leading-relaxed">{week.guideline}</p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
          <p className="text-[10px] font-bold uppercase tracking-widest text-text-muted flex items-center gap-2 mb-3">
            <ListChecks className="w-3.5 h-3.5 text-success" />
            Key points
          </p>
          <ul className="space-y-2 text-sm text-text-muted list-none">
            {week.keyPoints.map((pt, idx) => (
              <li key={idx} className="flex gap-2.5">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                <span className="leading-relaxed">{pt}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-primary/15 bg-primary/[0.04] p-4">
          <p className="text-[10px] font-bold uppercase tracking-widest text-primary mb-2">Mini project</p>
          <p className="text-sm text-text-muted leading-relaxed">{week.description}</p>
        </div>

        <div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-text-muted mb-3">Resources</p>
          <div className="grid grid-cols-1 gap-3">
            {week.resources.map((resource, i) => (
              <a
                key={i}
                href={resource.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-3 p-4 rounded-2xl bg-white/[0.04] border border-white/10 hover:border-primary/35 hover:bg-white/[0.07] transition-all group min-w-0"
              >
                <div
                  className={cn(
                    'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border',
                    resource.kind === 'youtube'
                      ? 'border-red-500/30 bg-red-500/10 text-red-400'
                      : 'border-sky-500/30 bg-sky-500/10 text-sky-300'
                  )}
                >
                  {resource.kind === 'youtube' ? (
                    <PlayCircle className="w-5 h-5" />
                  ) : (
                    <Globe className="w-5 h-5" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span
                      className={cn(
                        'text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md',
                        resource.kind === 'youtube'
                          ? 'bg-red-500/15 text-red-300'
                          : 'bg-sky-500/15 text-sky-200'
                      )}
                    >
                      {resource.sourceLabel}
                    </span>
                  </div>
                  <div className="text-sm font-bold text-white group-hover:text-primary transition-colors break-words">
                    {resource.title}
                  </div>
                  <div className="text-[11px] text-text-muted mt-1 truncate" title={resource.url}>
                    {resource.url.replace(/^https?:\/\/(www\.)?/, '')}
                  </div>
                </div>
                <ExternalLink className="w-4 h-4 text-text-muted group-hover:text-primary shrink-0 mt-1" />
              </a>
            ))}
          </div>
        </div>

        <div className="flex flex-col items-stretch sm:items-end gap-2 pt-2 border-t border-white/10">
          {week.status === 'completed' ? (
            <div className="flex flex-col sm:items-end gap-3 w-full">
              <div className="flex items-center gap-2 text-success">
                <CheckCircle2 className="w-5 h-5" />
                <span className="text-xs font-bold uppercase tracking-wide">Completed</span>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={busy}
                onClick={() => onCompleteChange(week.weekNumber, false)}
                className="rounded-xl border-white/15 text-xs w-full sm:w-auto"
              >
                {busy ? <Loader2 className="w-3 h-3 animate-spin" /> : 'Mark incomplete'}
              </Button>
            </div>
          ) : (
            <Button
              type="button"
              disabled={busy}
              onClick={() => onCompleteChange(week.weekNumber, true)}
              className={cn(
                'h-12 px-8 rounded-xl font-bold w-full sm:w-auto',
                week.status === 'current'
                  ? 'bg-primary text-white shadow-lg shadow-primary/25'
                  : 'bg-white/5 text-text-muted hover:bg-white/10'
              )}
            >
              {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Circle className="w-4 h-4 mr-2" />}
              Mark complete
            </Button>
          )}
        </div>
      </div>
    </GlassCard>
  )
}
