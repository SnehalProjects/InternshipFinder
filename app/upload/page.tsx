import { Navbar } from '@/components/landing/Navbar'
import { ResumeUpload } from '@/components/ResumeUpload'
import { GuestBanner } from '@/components/ui/GuestBanner'
import { TiltCard } from '@/components/ui/TiltCard'

export const metadata = {
  title: 'Upload Resume | InternIQ',
  description: 'Upload your resume for AI-powered skill analysis and internship matching.',
}

export default function UploadPage() {
  return (
    <main className="min-h-screen bg-background relative selection:bg-primary selection:text-white flex flex-col">
      {/* Background Animated Grain/Mesh Effect */}
      <div className="fixed inset-0 z-[-1] pointer-events-none opacity-20">
         <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(108,99,255,0.08),transparent)] blur-[100px]" />
         <div className="absolute top-0 right-0 w-full h-full bg-[url('/noise.svg')] opacity-10" />
      </div>

      <Navbar />
      <GuestBanner />
      
      <div className="flex-grow flex items-center justify-center px-6 pt-24 pb-12">
        <div className="w-full relative z-10 flex flex-col items-center">
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-4">
              Analyze Your Resume
            </h1>
            <p className="text-text-muted text-sm md:text-lg max-w-md mx-auto font-medium">
              Get detailed skill scores and matched opportunities in under 10 seconds.
            </p>
          </div>
          
          <TiltCard className="w-full max-w-2xl">
            <ResumeUpload />
          </TiltCard>
        </div>
      </div>

      {/* Decorative Glows */}
      <div className="absolute top-1/2 left-0 -translate-y-1/2 w-64 h-64 bg-primary/5 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute top-1/2 right-0 -translate-y-1/2 w-64 h-64 bg-secondary/5 rounded-full blur-[100px] pointer-events-none" />
    </main>
  )
}
