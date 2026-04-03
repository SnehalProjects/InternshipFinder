'use client'

import { motion } from 'framer-motion'
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, ResponsiveContainer, Tooltip } from 'recharts'
import { GlassCard } from '@/components/ui/GlassCard'
import { Button } from '@/components/ui/button'
import { ExternalLink, MapPin, DollarSign, Clock, CheckCircle2, XCircle, Route } from 'lucide-react'
import { Match } from './MatchSidebar'
import { useState } from 'react'
import { LoginModal } from '../auth/LoginModal'
import { useSession } from '@/hooks/useSession'
import { cn } from '@/lib/utils'
import { SkillPill } from '@/components/ui/SkillPill'

interface MatchDetailProps {
  match: Match & {
    location: string
    stipend: string
    duration: string
    applyUrl: string
    description: string
    radarData: { subject: string; score: number; fullMark: number }[]
    matchingSkills: string[]
    missingSkills: string[]
    bonusSkills?: string[]
    insight?: string
  }
}

export function MatchDetailPanel({ match }: MatchDetailProps) {
  const { isGuest } = useSession()
  const [showLogin, setShowLogin] = useState(false)

  const handleBuildRoadmap = () => {
    if (isGuest) {
      setShowLogin(true)
    } else {
      // Navigate to roadmap
      window.location.href = `/roadmap/${match.id}`
    }
  }

  return (
    <div className="flex flex-col h-full space-y-6">
      <LoginModal 
        isOpen={showLogin} 
        onClose={() => setShowLogin(false)} 
        message="Save your roadmap and track your progress towards landing this internship."
      />

      {/* Header Info */}
      <GlassCard className="border-white/5 border-b-primary/20 backdrop-blur-3xl">
        <div className="flex flex-col md:flex-row justify-between gap-6">
          <div className="space-y-4">
             <div className="flex items-center gap-3">
               <div className="px-3 py-1 rounded bg-primary/10 border border-primary/30 text-[10px] font-bold text-primary uppercase">
                 {match.mode}
               </div>
               <h2 className="text-3xl md:text-5xl font-bold tracking-tighter">{match.company}</h2>
             </div>
             <p className="text-xl text-text-muted mt-2 font-medium">{match.role}</p>
             
             <div className="flex flex-wrap items-center gap-6 pt-4 text-sm text-text-muted">
                <div className="flex items-center gap-2"><MapPin className="w-4 h-4 text-primary" />{match.location}</div>
                <div className="flex items-center gap-2"><DollarSign className="w-4 h-4 text-success" />{match.stipend}</div>
                <div className="flex items-center gap-2"><Clock className="w-4 h-4 text-warning" />{match.duration}</div>
             </div>
          </div>
          
          <div className="flex flex-col gap-3 shrink-0">
             <Button 
                onClick={() => window.open(match.applyUrl, '_blank')}
                className="h-14 px-8 bg-surface border border-white/10 hover:border-primary/40 text-white rounded-2xl font-bold group"
             >
                Apply Now
                <ExternalLink className="ml-2 w-4 h-4 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
             </Button>
             <Button 
                onClick={handleBuildRoadmap}
                className="h-14 px-8 bg-primary hover:bg-primary/80 text-white rounded-2xl font-bold shadow-lg shadow-primary/20"
             >
                <Route className="mr-2 w-5 h-5" />
                Build My Roadmap
             </Button>
          </div>
        </div>
      </GlassCard>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 flex-grow">
        {/* Radar Match Chart */}
        <GlassCard className="flex flex-col">
          <h4 className="text-sm font-bold uppercase tracking-widest text-text-muted mb-6">Match Breakdown</h4>
          <div className="flex-grow w-full h-[300px]">
             <ResponsiveContainer width="100%" height="100%">
               <RadarChart cx="50%" cy="50%" outerRadius="80%" data={match.radarData}>
                 <PolarGrid stroke="rgba(255,255,255,0.05)" />
                 <PolarAngleAxis 
                   dataKey="subject" 
                   tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 10, fontWeight: 700 }} 
                 />
                 <Radar
                   name="Match Score"
                   dataKey="score"
                   stroke="#6C63FF"
                   fill="#6C63FF"
                   fillOpacity={0.4}
                 />
                 <Tooltip
                    contentStyle={{ backgroundColor: '#111128', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                    itemStyle={{ color: '#F0F0FF' }}
                 />
               </RadarChart>
             </ResponsiveContainer>
          </div>
          <div className="text-center mt-4 space-y-2">
             {match.insight ? (
               <p className="text-xs text-text-muted text-left leading-relaxed">💡 {match.insight}</p>
             ) : (
               <p className="text-xs text-text-muted">High scores in Semantic Match indicate strong resonance with job requirements.</p>
             )}
          </div>
        </GlassCard>

        {/* Skills Comparison */}
        <GlassCard className="flex flex-col overflow-auto custom-scrollbar">
           <h4 className="text-sm font-bold uppercase tracking-widest text-text-muted mb-6">Skill Comparison</h4>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-4">
                 <div className="flex items-center gap-2 text-xs font-bold text-success uppercase tracking-wider mb-2">
                    <CheckCircle2 className="w-4 h-4" />
                    Matching Skills
                 </div>
                 <div className="flex flex-wrap gap-3">
                    {match.matchingSkills.map((skill, i) => (
                       <SkillPill 
                          key={i}
                          skill={skill}
                          level="strong"
                          matchCount={Math.floor(Math.random() * 5) + 5}
                       />
                    ))}
                 </div>
              </div>
              <div className="space-y-4">
                 <div className="flex items-center gap-2 text-xs font-bold text-danger uppercase tracking-wider mb-2">
                    <XCircle className="w-4 h-4" />
                    Missing Skills
                 </div>
                 <div className="flex flex-wrap gap-3">
                    {match.missingSkills.map((skill, i) => (
                       <SkillPill 
                          key={i}
                          skill={skill}
                          level="missing"
                          matchCount={Math.floor(Math.random() * 3) + 1}
                       />
                    ))}
                 </div>
              </div>
              {match.bonusSkills && match.bonusSkills.length > 0 && (
              <div className="space-y-4 md:col-span-2">
                 <div className="flex items-center gap-2 text-xs font-bold text-text-muted uppercase tracking-wider mb-2">
                    Bonus strengths
                 </div>
                 <div className="flex flex-wrap gap-3">
                    {match.bonusSkills.map((skill, i) => (
                       <SkillPill key={i} skill={skill} level="strong" matchCount={0} />
                    ))}
                 </div>
              </div>
              )}
           </div>
        </GlassCard>
      </div>
    </div>
  )
}
