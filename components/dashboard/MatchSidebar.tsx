'use client'

import { motion } from 'framer-motion'
import { Filter, MapPin, Building2, LayoutGrid, Monitor, Map } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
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
  onFilterChange: (mode: InternshipMode | 'All') => void
  activeFilter: InternshipMode | 'All'
}

export function MatchSidebar({ matches, selectedId, onSelect, onFilterChange, activeFilter }: MatchSidebarProps) {
  return (
    <div className="flex flex-col h-full space-y-6">
      {/* Filter Bar */}
      <div className="glass p-3 rounded-2xl border-white/5 flex items-center justify-between gap-2 overflow-x-auto no-scrollbar">
        <Button 
          variant={activeFilter === 'All' ? 'default' : 'ghost'} 
          size="sm"
          onClick={() => onFilterChange('All')}
          className={cn("rounded-xl h-9", activeFilter === 'All' ? "bg-primary text-white" : "text-text-muted hover:text-white")}
        >
          <LayoutGrid className="w-4 h-4 mr-2" />
          All
        </Button>
        <Button 
          variant={activeFilter === 'Remote' ? 'default' : 'ghost'} 
          size="sm"
          onClick={() => onFilterChange('Remote')}
          className={cn("rounded-xl h-9", activeFilter === 'Remote' ? "bg-primary text-white" : "text-text-muted hover:text-white")}
        >
          <Monitor className="w-4 h-4 mr-2" />
          Remote
        </Button>
        <Button 
          variant={activeFilter === 'Hybrid' ? 'default' : 'ghost'} 
          size="sm"
          onClick={() => onFilterChange('Hybrid')}
          className={cn("rounded-xl h-9", activeFilter === 'Hybrid' ? "bg-primary text-white" : "text-text-muted hover:text-white")}
        >
          <Map className="w-4 h-4 mr-2" />
          Hybrid
        </Button>
        <Button 
          variant={activeFilter === 'On-site' ? 'default' : 'ghost'} 
          size="sm"
          onClick={() => onFilterChange('On-site')}
          className={cn("rounded-xl h-9", activeFilter === 'On-site' ? "bg-primary text-white" : "text-text-muted hover:text-white")}
        >
          <Building2 className="w-4 h-4 mr-2" />
          On-site
        </Button>
      </div>

      {/* Matches List */}
      <div className="flex-grow space-y-3 overflow-y-auto pr-2 custom-scrollbar">
        {matches.map((match) => (
          <motion.div
            key={match.id}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onSelect(match.id)}
            className={cn(
              "group relative flex items-center gap-4 p-4 rounded-2xl cursor-pointer border transition-all duration-300",
              selectedId === match.id 
                ? "bg-primary/10 border-primary/40 shadow-[0_0_20px_rgba(108,99,255,0.15)]" 
                : "bg-white/[0.02] border-white/5 hover:border-white/10 hover:bg-white/[0.04]"
            )}
          >
            {/* Logo Initial */}
            <div 
               className="w-12 h-12 rounded-xl flex items-center justify-center text-lg font-bold text-white shadow-lg border border-white/10 shrink-0"
               style={{ background: match.logoColor || '#6C63FF' }}
            >
              {match.company.charAt(0)}
            </div>

            {/* Match Info */}
            <div className="flex-grow min-w-0">
               <h4 className="font-bold text-sm truncate group-hover:text-primary transition-colors">{match.company}</h4>
               <p className="text-xs text-text-muted truncate">{match.role}</p>
               <div className="flex items-center gap-2 mt-1.5">
                  <span className={cn(
                    "px-1.5 py-0.5 rounded text-[10px] font-bold uppercase",
                    match.mode === 'Remote' && "bg-secondary/10 text-secondary border border-secondary/20",
                    match.mode === 'Hybrid' && "bg-primary/10 text-primary border border-primary/20",
                    match.mode === 'On-site' && "bg-success/10 text-success border border-success/20"
                  )}>
                    {match.mode}
                  </span>
               </div>
            </div>

            {/* Match Score Ring */}
            <div className="shrink-0 flex items-center justify-center">
               <MatchScoreRing 
                  score={match.matchScore} 
                  size={48} 
                  strokeWidth={4} 
               />
               {/* Pulsing indicator for selected */}
               {selectedId === match.id && (
                 <div className={cn(
                  "absolute w-12 h-12 rounded-full animate-ping opacity-20",
                  match.matchScore >= 80 ? "bg-success" : match.matchScore >= 50 ? "bg-warning" : "bg-danger"
                 )} />
               )}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
