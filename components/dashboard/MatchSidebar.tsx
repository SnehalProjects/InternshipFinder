'use client'

import { motion } from 'framer-motion'
import { Building2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { MatchScoreRing } from '@/components/ui/MatchScoreRing'

export type InternshipMode = 'Remote' | 'Hybrid' | 'On-site'

export interface Match {
  id: string
  company: string
  role: string
  mode: InternshipMode
  matchScore: number
  logoColor?: string
}

interface MatchSidebarProps {
  matches: Match[]
  selectedId: string
  onSelect: (id: string) => void
}

/** Top matches from Supabase embedding + skill scoring — no location filters. */
export function MatchSidebar({ matches, selectedId, onSelect }: MatchSidebarProps) {
  return (
    <div className="flex flex-col h-full space-y-4">
      <div className="flex items-center gap-2 text-xs font-bold text-text-muted uppercase tracking-widest px-1">
        <Building2 className="w-4 h-4 text-primary" />
        Top matches (ranked)
      </div>

      <div className="flex-grow space-y-3 overflow-y-auto pr-2 custom-scrollbar">
        {matches.map((match, index) => (
          <motion.div
            key={match.id}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onSelect(match.id)}
            className={cn(
              'group relative flex items-center gap-4 p-4 rounded-2xl cursor-pointer border transition-all duration-300',
              selectedId === match.id
                ? 'bg-primary/10 border-primary/40 shadow-[0_0_20px_rgba(108,99,255,0.15)]'
                : 'bg-white/[0.02] border-white/5 hover:border-white/10 hover:bg-white/[0.04]'
            )}
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/5 text-xs font-bold text-text-muted border border-white/10">
              {index + 1}
            </span>

            <div
              className="w-11 h-11 rounded-xl flex items-center justify-center text-base font-bold text-white shadow-lg border border-white/10 shrink-0"
              style={{ background: match.logoColor || '#6C63FF' }}
            >
              {match.company.charAt(0)}
            </div>

            <div className="flex-grow min-w-0">
              <h4 className="font-bold text-sm truncate group-hover:text-primary transition-colors">
                {match.company}
              </h4>
              <p className="text-xs text-text-muted truncate">{match.role}</p>
            </div>

            <div className="shrink-0 flex items-center justify-center relative">
              <MatchScoreRing score={match.matchScore} size={48} strokeWidth={4} />
              {selectedId === match.id && (
                <div
                  className={cn(
                    'absolute w-12 h-12 rounded-full animate-ping opacity-20 pointer-events-none',
                    match.matchScore >= 80
                      ? 'bg-success'
                      : match.matchScore >= 50
                        ? 'bg-warning'
                        : 'bg-danger'
                  )}
                />
              )}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
