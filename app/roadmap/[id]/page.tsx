'use client'

import { useEffect, useState, useMemo } from 'react'
import { Navbar } from '@/components/landing/Navbar'
import { WeekCard, Week } from '@/components/roadmap/WeekCard'
import { TimelineDot } from '@/components/roadmap/TimelineDot'
import { useSession } from '@/hooks/useSession'
import { motion } from 'framer-motion'
import { ArrowLeft, BookMarked, Target, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const MOCK_WEEKS: Week[] = [
  {
    weekNumber: 1,
    title: "Mastering React Hooks & State",
    description: "Deep dive into useEffect, useMemo, and custom hooks to build high-performance components. Focus on complex state management patterns.",
    status: 'completed',
    estimatedHours: 12,
    resources: [
      { title: "React Dev - Hooks", url: "https://react.dev/reference/react", type: "Docs" },
      { title: "Advanced Hooks Course", url: "#", type: "Video" },
    ]
  },
  {
    weekNumber: 2,
    title: "TypeScript Deep Dive",
    description: "Learn advanced types, generics, and utility types. Focus on making your components type-safe and scalable for large code bases.",
    status: 'current',
    estimatedHours: 10,
    resources: [
      { title: "TS Handbooks", url: "https://typescriptlang.org", type: "Docs" },
      { title: "Type-Safe React Patterns", url: "#", type: "Article" },
    ]
  },
  {
    weekNumber: 3,
    title: "Testing & Performance",
    description: "Unit testing with Vitest/React Testing Library and performance profiling with Chrome DevTools. Learn how to optimize for Core Web Vitals.",
    status: 'upcoming',
    estimatedHours: 15,
    resources: [
      { title: "Testing Library Docs", url: "#", type: "Docs" },
      { title: "Perf 101", url: "#", type: "Lab" },
    ]
  },
  {
    weekNumber: 4,
    title: "System Design for Interns",
    description: "Understanding how large scale applications are architected. Learn about caching, load balancing, and database optimization.",
    status: 'upcoming',
    estimatedHours: 8,
    resources: [
      { title: "System Design Primer", url: "#", type: "Repo" },
      { title: "Frontend scalability", url: "#", type: "Talk" },
    ]
  },
]

export default function RoadmapPage({ params }: { params: { id: string } }) {
  const { user, isGuest } = useSession()
  const [weeks, setWeeks] = useState(MOCK_WEEKS)

  useEffect(() => {
    // If guest, we might want to redirect, but for demo we stay
    // if (isGuest) window.location.href = '/upload'
  }, [isGuest])

  const handleComplete = (weekNumber: number) => {
    setWeeks(prev => prev.map(w => 
      w.weekNumber === weekNumber ? { ...w, status: 'completed' } : 
      w.weekNumber === weekNumber + 1 && w.status === 'upcoming' ? { ...w, status: 'current' } : w
    ))
  }

  const progress = useMemo(() => {
    const completed = weeks.filter(w => w.status === 'completed').length
    return (completed / weeks.length) * 100
  }, [weeks])

  return (
    <main className="min-h-screen bg-background relative selection:bg-primary selection:text-white pb-32">
      {/* Background Animated Grain/Mesh Effect */}
      <div className="fixed inset-0 z-[-1] pointer-events-none opacity-20">
         <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(108,99,255,0.08),transparent)] blur-[100px]" />
         <div className="absolute top-0 right-0 w-full h-full bg-[url('/noise.svg')] opacity-10" />
      </div>

      <Navbar />

      <div className="container mx-auto px-6 pt-28">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-8 mb-16 px-4">
           <div className="space-y-4">
             <button 
                onClick={() => window.history.back()}
                className="flex items-center gap-2 text-xs font-bold text-text-muted hover:text-primary transition-colors uppercase tracking-widest"
             >
                <ArrowLeft className="w-4 h-4" />
                Back to Dashboard
             </button>
             <h1 className="text-4xl md:text-6xl font-bold tracking-tight">Your Skill Roadmap</h1>
             <p className="text-text-muted text-lg max-w-xl font-medium">
                Bridge your skill gaps to land the <span className="text-white">Software Engineer Intern</span> role at Google.
             </p>
           </div>

           <div className="glass p-6 rounded-3xl border-white/5 w-full md:w-80 shadow-2xl">
              <div className="flex justify-between items-center mb-4">
                 <div className="flex items-center gap-2">
                    <Target className="w-4 h-4 text-primary" />
                    <span className="text-xs font-bold text-text-muted uppercase">Overall Progress</span>
                 </div>
                 <span className="text-sm font-black text-primary font-mono">{Math.round(progress)}%</span>
              </div>
              <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden border border-white/5">
                 <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 1 }}
                    className="h-full bg-primary shadow-[0_0_15px_rgba(108,99,255,0.5)]"
                 />
              </div>
           </div>
        </div>

        {/* Timeline Flow */}
        <div className="relative max-w-4xl mx-auto pl-6 md:pl-0">
          {/* Vertical Connecting Line */}
          <div className="absolute top-0 bottom-0 left-[34px] md:left-1/2 md:-translate-x-1/2 w-px bg-gradient-to-b from-primary via-white/10 to-transparent z-0" />
          
          <div className="space-y-12">
            {weeks.map((week, idx) => (
              <div key={week.weekNumber} className={cn(
                "relative z-10 flex flex-col md:flex-row items-center gap-6 md:gap-0",
                idx % 2 === 0 ? "md:flex-row-reverse" : ""
              )}>
                {/* Left/Right Side Content */}
                <motion.div 
                  initial={{ opacity: 0, x: idx % 2 === 0 ? 50 : -50 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  className="w-full md:w-[45%]"
                >
                   <WeekCard week={week} onComplete={handleComplete} />
                </motion.div>

                {/* Center Timeline Dot */}
                <div className="md:w-[10%] flex justify-center">
                   <TimelineDot status={week.status} />
                </div>

                {/* Empty Side for Desktop Symmetry */}
                <div className="hidden md:block md:w-[45%]" />
              </div>
            ))}
          </div>
        </div>

        {/* Final Celebration State */}
        {progress === 100 && (
           <motion.div
             initial={{ opacity: 0, y: 20 }}
             animate={{ opacity: 1, y: 0 }}
             className="mt-24 text-center glass p-12 rounded-[3rem] border-success/30 max-w-2xl mx-auto shadow-[0_0_50px_rgba(0,230,118,0.1)]"
           >
              <div className="w-20 h-20 rounded-2xl bg-success/10 flex items-center justify-center mx-auto mb-6 border border-success/20">
                 <Sparkles className="w-10 h-10 text-success" />
              </div>
              <h2 className="text-3xl font-bold mb-4 italic">Congratulations!</h2>
              <p className="text-text-muted mb-8 leading-relaxed">
                 You've completed all recommended modules. You're now a 
                 <span className="text-white font-bold"> 100% Match </span> 
                 for this role. Ready to apply?
              </p>
              <Button className="h-14 px-12 bg-success text-white rounded-2xl font-bold shadow-lg shadow-success/20">
                 Apply with Your New Profile →
              </Button>
           </motion.div>
        )}
      </div>
    </main>
  )
}
