'use client'

import { useEffect, useState, useMemo } from 'react'
import { Navbar } from '@/components/landing/Navbar'
import { PredictedRoleCard } from '@/components/dashboard/PredictedRoleCard'
import { MatchSidebar, Match, InternshipMode } from '@/components/dashboard/MatchSidebar'
import { MatchDetailPanel } from '@/components/dashboard/MatchDetailPanel'
import { SkillGapSummary, SkillGap } from '@/components/dashboard/SkillGapSummary'
import { useSession } from '@/hooks/useSession'
import { motion, AnimatePresence } from 'framer-motion'
import { Loader2 } from 'lucide-react'

export default function DashboardPage() {
  const { user, sessionId, isGuest } = useSession()
  const [matches, setMatches] = useState<any[]>([])
  const [profile, setProfile] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [activeFilter, setActiveFilter] = useState<InternshipMode | 'All'>('All')

  const userId = user?.id || sessionId

  useEffect(() => {
    if (!userId) return

    const fetchData = async () => {
      setLoading(true)
      try {
        const [matchesRes, profileRes] = await Promise.all([
          fetch(`/api/matches?userId=${userId}`),
          fetch(`/api/profile?userId=${userId}`)
        ])

        if (matchesRes.ok && profileRes.ok) {
          const matchesData = await matchesRes.json()
          const profileData = await profileRes.json()
          
          const formattedMatches = matchesData.map((m: any) => ({
            id: m.internships.id,
            company: m.internships.company,
            role: m.internships.title,
            mode: 'Remote' as InternshipMode, // Default or parsed from desc
            matchScore: Math.round(m.similarity_score * 100),
            logoColor: "#" + Math.floor(Math.random()*16777215).toString(16),
            location: m.internships.location,
            stipend: "$ - ",
            duration: " - ",
            applyUrl: "#",
            description: m.internships.description,
            radarData: [
               { subject: 'Skill Match', score: Math.round(m.similarity_score * 100), fullMark: 100 },
               { subject: 'Role Match', score: 85, fullMark: 100 },
               { subject: 'Exp Level', score: 70, fullMark: 100 },
            ],
            matchingSkills: profileData.skills.filter((s: string) => m.internships.required_skills.includes(s)),
            missingSkills: m.internships.required_skills.filter((s: string) => !profileData.skills.includes(s)),
          }))

          setMatches(formattedMatches)
          setProfile(profileData)
          if (formattedMatches.length > 0) setSelectedId(formattedMatches[0].id)
        }
      } catch (err) {
        console.error("Data fetch error", err)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [userId])

  const filteredMatches = useMemo(() => {
    if (activeFilter === 'All') return matches
    return matches.filter(m => m.mode === activeFilter)
  }, [matches, activeFilter])

  const selectedMatch = useMemo(() => {
    return matches.find(m => m.id === selectedId) || matches[0]
  }, [matches, selectedId])

  const skillGaps = useMemo(() => {
     if (!matches || matches.length === 0) return []
     // Aggregate top 5 missing skills across all matches
     const gapCounts: Record<string, number> = {}
     matches.forEach(m => {
       m.missingSkills.forEach((s: string) => {
         gapCounts[s] = (gapCounts[s] || 0) + 1
       })
     })
     return Object.entries(gapCounts)
       .map(([name, count]) => ({ name, count, progress: 0, category: 'Technical' }))
       .sort((a, b) => b.count - a.count)
       .slice(0, 5)
  }, [matches])

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4 text-primary">
         <Loader2 className="w-12 h-12 animate-spin" />
         <p className="text-sm font-medium animate-pulse">Loading your dashboard...</p>
      </div>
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
        <motion.div
           initial={{ opacity: 0, y: -20 }}
           animate={{ opacity: 1, y: 0 }}
           transition={{ duration: 0.8 }}
        >
          <PredictedRoleCard 
            role={profile?.experience_level ? `${profile.experience_level} Developer` : "Software Intern"}
            confidence={84}
            alternateRoles={["Frontend Developer", "MERN Stack Developer"]}
            skills={profile?.skills?.map((s: string) => ({ name: s, level: 'strong' })) || []}
          />
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:min-h-[700px]">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="lg:col-span-4"
          >
            <MatchSidebar 
              matches={filteredMatches}
              selectedId={selectedId || ""}
              onSelect={setSelectedId}
              onFilterChange={setActiveFilter}
              activeFilter={activeFilter}
            />
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="lg:col-span-8"
          >
             <AnimatePresence mode="wait">
               {selectedMatch && (
                 <motion.div
                   key={selectedId}
                   initial={{ opacity: 0, scale: 0.98 }}
                   animate={{ opacity: 1, scale: 1 }}
                   exit={{ opacity: 0, scale: 0.98 }}
                   transition={{ duration: 0.4 }}
                   className="h-full"
                 >
                   <MatchDetailPanel match={selectedMatch as any} />
                 </motion.div>
               )}
             </AnimatePresence>
          </motion.div>
        </div>

        <motion.div
           initial={{ opacity: 0, y: 20 }}
           animate={{ opacity: 1, y: 0 }}
           transition={{ duration: 0.8, delay: 0.4 }}
        >
          <SkillGapSummary gaps={skillGaps as any} />
        </motion.div>
      </div>
    </main>
  )
}
