'use client'

import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { FileUp, Globe, Users, Share2, Mail } from 'lucide-react'

export function CTAFooter() {
  const router = useRouter()
  return (
    <footer className="py-24 relative overflow-hidden bg-background">
      {/* Decorative Glows */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-secondary/10 rounded-full blur-[120px] pointer-events-none" />
      
      <div className="container mx-auto px-6 relative z-10 text-center">
        <motion.div
           initial={{ opacity: 0, scale: 0.9 }}
           whileInView={{ opacity: 1, scale: 1 }}
           viewport={{ once: true }}
           className="glass p-16 rounded-[2rem] border-white/5 mb-24"
        >
          <h2 className="text-4xl md:text-5xl font-bold mb-6">Ready to find your <br /> perfect internship?</h2>
          <p className="text-text-muted mb-10 max-w-xl mx-auto">
            Join 5,000+ students landing internships at top companies using our AI skill matching system.
          </p>
          
          <Button
            onClick={() => router.push('/upload')}
            className="h-16 px-12 bg-primary hover:bg-primary/80 text-white rounded-full text-xl shadow-[0_0_40px_rgba(108,99,255,0.4)] group"
          >
             <FileUp className="mr-3 w-6 h-6 group-hover:bounce" />
             Upload Your Resume →
          </Button>
          <p className="mt-6 text-xs text-text-muted">No sign-up required for initial analysis.</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 text-left pt-12 border-t border-white/5">
          <div className="col-span-1 md:col-span-1">
             <div className="text-2xl font-bold tracking-tight mb-4">InternIQ</div>
             <p className="text-sm text-text-muted leading-relaxed">
                Empowering the next generation of talent through AI-driven skill matching and career roadmaps.
             </p>
             <div className="flex gap-4 mt-6">
                <Globe className="w-5 h-5 text-text-muted hover:text-primary cursor-pointer transition-colors" />
                <Users className="w-5 h-5 text-text-muted hover:text-primary cursor-pointer transition-colors" />
                <Share2 className="w-5 h-5 text-text-muted hover:text-primary cursor-pointer transition-colors" />
             </div>
          </div>

          <div>
             <h4 className="text-sm font-bold uppercase tracking-widest mb-6">Product</h4>
             <ul className="space-y-4 text-sm text-text-muted">
                <li className="hover:text-primary cursor-pointer">Skill Search</li>
                <li className="hover:text-primary cursor-pointer">Match Scores</li>
                <li className="hover:text-primary cursor-pointer">Roadmaps</li>
                <li className="hover:text-primary cursor-pointer">Assessments</li>
             </ul>
          </div>

          <div>
             <h4 className="text-sm font-bold uppercase tracking-widest mb-6">Company</h4>
             <ul className="space-y-4 text-sm text-text-muted">
                <li className="hover:text-primary cursor-pointer">About Us</li>
                <li className="hover:text-primary cursor-pointer">Contact</li>
                <li className="hover:text-primary cursor-pointer">Careers</li>
                <li className="hover:text-primary cursor-pointer">Blog</li>
             </ul>
          </div>

          <div>
             <h4 className="text-sm font-bold uppercase tracking-widest mb-6">Legal</h4>
             <ul className="space-y-4 text-sm text-text-muted">
                <li className="hover:text-primary cursor-pointer">Privacy Policy</li>
                <li className="hover:text-primary cursor-pointer">Terms of Service</li>
                <li className="hover:text-primary cursor-pointer">Cookie Settings</li>
             </ul>
          </div>
        </div>

        <div className="mt-12 text-center text-xs text-text-muted">
          © 2026 InternIQ. All rights reserved. Made with ✨ for developers.
        </div>
      </div>
    </footer>
  )
}
