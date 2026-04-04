'use client'

import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { FileText, Upload, X, CheckCircle, Loader2, FileUp, AlertCircle, Cpu } from 'lucide-react'
import { useSession } from '@/hooks/useSession'
import { cn } from '@/lib/utils'
import { createBrowserClient } from '@supabase/ssr'
import { useRouter } from 'next/navigation'

export function ResumeUpload() {
  const { user, sessionId, isGuest } = useSession()
  const router = useRouter()
  const [file, setFile] = useState<File | null>(null)
  const [text, setText] = useState('')
  const [showTextArea, setShowTextArea] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
  
  // Processing state
  const [isProcessing, setIsProcessing] = useState(false)
  const [processingStep, setProcessingStep] = useState(0)
  
  const fileInputRef = useRef<HTMLInputElement>(null)

  const steps = [
    "Extracting text from PDF",
    "Identifying your skills",
    "Predicting your role",
    "Finding matching internships"
  ]

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    validateAndSetFile(selectedFile)
  }

  const validateAndSetFile = (selectedFile?: File) => {
    setError(null)
    if (!selectedFile) return
    
    const allowedMimeTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ]

    const allowedExtensions = ['pdf', 'doc', 'docx']
    const extension = selectedFile.name.split('.').pop()?.toLowerCase() || ''

    if ((!selectedFile.type || !allowedMimeTypes.includes(selectedFile.type)) && !allowedExtensions.includes(extension)) {
       setError("Please upload a PDF or Word document (DOC/DOCX).")
       return
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
       setError("File size exceeds 5MB limit.")
       return
    }

    setFile(selectedFile)
    setText('') // Clear text if file selected
  }

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const droppedFile = e.dataTransfer.files?.[0]
    validateAndSetFile(droppedFile)
  }

  const handleAnalyze = async () => {
    if (!file && !text) return
    const userId = user?.id ?? null
    if (!userId && !sessionId) {
       setError("Session error. Please refresh.")
       return
    }

    setIsProcessing(true)
    setProcessingStep(0)

    try {
      let filePath = ''
      
      // Step 1: Upload File (if applicable)
      if (file) {
        setProcessingStep(0) // "Extracting text" logic starts
        const fileExt = file.name.split('.').pop()
        const ownerPrefix = userId ?? `guest/${sessionId}`
        filePath = `${ownerPrefix}/${crypto.randomUUID()}.${fileExt}`
        
        const { error: uploadError } = await supabase.storage
          .from('resumes')
          .upload(filePath, file, { upsert: true })
        
        if (uploadError) throw new Error(`Upload failed: ${uploadError.message}`)
      } else if (text) {
        // If text-only, we should ideally have an API that handles text-only
        // For now, let's assume we create a mini-PDF or just send text
        // Actually, the API expects filePath. Let's create a text-file if it's text.
        const blob = new Blob([text], { type: 'text/plain' })
        const ownerPrefix = userId ?? `guest/${sessionId}`
        filePath = `${ownerPrefix}/${crypto.randomUUID()}.txt`
        const { error: uploadError } = await supabase.storage
          .from('resumes')
          .upload(filePath, blob, { upsert: true })
          
        if (uploadError) throw new Error(`Text upload failed: ${uploadError.message}`)
      }

      setProcessingStep(1) // Identifying skills

      // Step 2: Call Processing API
      const res = await fetch('/api/resume/process', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, sessionId, filePath })
      })

      if (!res.ok) {
        let errorMessage = 'Processing failed'
        const resText = await res.text()
        if (resText) {
          try {
            const errorData = JSON.parse(resText)
            errorMessage = errorData?.error || errorData?.message || errorMessage
          } catch (jsonErr) {
            errorMessage = resText
          }
        }
        throw new Error(errorMessage)
      }

      setProcessingStep(3) // Final step
      
      // Artificial delay for smooth transition
      setTimeout(() => {
        router.push('/dashboard')
      }, 1000)

    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unexpected error while processing your resume.'
      setError(message)
      setIsProcessing(false)
    }
  }

  // Simulated progress steps during the long API call
  useEffect(() => {
    if (isProcessing && processingStep < steps.length - 1) {
      const interval = setInterval(() => {
        setProcessingStep(prev => prev < 2 ? prev + 1 : prev)
      }, 2000)
      return () => clearInterval(interval)
    }
  }, [isProcessing, processingStep])

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6">
      {/* Guest Notice */}
      <AnimatePresence>
        {isGuest && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass px-4 py-2 rounded-full border-primary/20 text-xs text-text-muted flex items-center justify-center gap-2 mx-auto w-fit"
          >
            <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
            No account needed — results shown instantly
          </motion.div>
        )}
      </AnimatePresence>

      <div className={cn(
        "glass overflow-hidden rounded-3xl border-white/5 transition-all duration-500 relative",
        isProcessing ? "border-primary/40 shadow-[0_0_50px_rgba(108,99,255,0.15)]" : "hover:border-white/10"
      )}>
        <AnimatePresence mode="wait">
          {!isProcessing ? (
            <motion.div 
              key="upload"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="p-8 md:p-12"
            >
              <label
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={onDrop}
                htmlFor="resume-upload-input"
                className={cn(
                  "block relative group cursor-pointer border-2 border-dashed rounded-2xl p-12 text-center transition-all duration-300",
                  isDragging ? "border-primary bg-primary/5 scale-[1.02]" : "border-white/10 hover:border-primary/40 hover:bg-white/[0.02]"
                )}
              >
                <input 
                  type="file" 
                  id="resume-upload-input"
                  ref={fileInputRef} 
                  onChange={handleFileChange} 
                  className="sr-only" 
                  accept=".pdf,.doc,.docx"
                />
                
                <div className="relative mb-6">
                  <motion.div
                    animate={{ y: [0, -8, 0] }}
                    transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                    className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto border border-primary/20 group-hover:bg-primary/20 group-hover:border-primary/40 transition-colors"
                  >
                    <FileUp className="w-10 h-10 text-primary" />
                  </motion.div>
                </div>

                <h3 className="text-xl font-bold mb-2">
                  {file ? file.name : "Drop your resume here"}
                </h3>
                <p className="text-text-muted text-sm px-8">
                  {file ? (
                    <span className="flex items-center justify-center gap-1.5 text-success">
                      <CheckCircle className="w-4 h-4" /> 
                      {(file.size / 1024 / 1024).toFixed(2)} MB • Ready to analyze
                    </span>
                  ) : (
                    "or click to browse from your computer (PDF/DOC/DOCX only, max 5MB)"
                  )}
                </p>

                {file && (
                   <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={(e) => { e.stopPropagation(); setFile(null) }}
                    className="mt-4 text-xs text-danger hover:text-danger/80 hover:bg-danger/10"
                   >
                     Remove file
                   </Button>
                )}
              </label>

              {/* Textarea Toggle */}
              <div className="mt-8 text-center">
                <div className="flex items-center gap-4 mb-4">
                  <div className="h-px bg-white/5 flex-grow" />
                  <span className="text-[10px] uppercase tracking-widest text-text-muted">Or</span>
                  <div className="h-px bg-white/5 flex-grow" />
                </div>
                
                <button 
                  onClick={() => setShowTextArea(!showTextArea)}
                  className="text-sm text-text-muted hover:text-primary transition-colors flex items-center gap-2 mx-auto"
                >
                  <FileText className="w-4 h-4" />
                  Paste resume text instead
                </button>

                <AnimatePresence>
                  {showTextArea && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="mt-4 overflow-hidden"
                    >
                      <textarea
                        value={text}
                        onChange={(e) => { setText(e.target.value); setFile(null) }}
                        placeholder="Paste the plain text of your resume here..."
                        className="w-full h-48 bg-white/5 border border-white/10 rounded-xl p-4 text-sm focus:outline-none focus:border-primary/40 transition-colors resize-none"
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {error && (
                <div className="mt-6 p-3 rounded-lg bg-danger/10 border border-danger/20 text-danger text-xs flex items-center justify-center gap-2">
                  <AlertCircle className="w-4 h-4" />
                  {error}
                </div>
              )}

              <div className="mt-10">
                <Button 
                  disabled={!file && !text}
                  onClick={handleAnalyze}
                  className="w-full h-14 bg-primary hover:bg-primary/80 text-white rounded-full text-lg shadow-[0_0_20px_rgba(108,99,255,0.2)] disabled:opacity-50 disabled:cursor-not-allowed group transition-all"
                >
                  Analyze My Resume
                  <motion.span 
                    animate={{ x: [0, 5, 0] }}
                    transition={{ repeat: Infinity, duration: 1.5 }}
                    className="ml-2"
                  >
                    →
                  </motion.span>
                </Button>
              </div>
            </motion.div>
          ) : (
            <motion.div 
              key="processing"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="p-12 text-center"
            >
              <div className="relative w-24 h-24 mx-auto mb-8">
                <div className="absolute inset-0 rounded-full border-4 border-primary/20" />
                <div className="absolute inset-0 rounded-full border-4 border-primary border-t-transparent animate-spin" />
                <div className="absolute inset-0 flex items-center justify-center">
                   <Cpu className="w-10 h-10 text-primary animate-pulse" />
                </div>
              </div>

              <h2 className="text-3xl font-bold mb-8">AI Reading Your Resume...</h2>
              
              <div className="max-w-xs mx-auto space-y-4 text-left">
                {steps.map((step, idx) => (
                  <motion.div 
                    key={idx}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ 
                       opacity: processingStep >= idx ? 1 : 0.3,
                       x: processingStep >= idx ? 0 : -10
                    }}
                    className="flex items-center gap-3"
                  >
                    {processingStep > idx ? (
                      <CheckCircle className="w-5 h-5 text-success" />
                    ) : processingStep === idx ? (
                      <Loader2 className="w-5 h-5 text-primary animate-spin" />
                    ) : (
                      <div className="w-5 h-5 rounded-full border border-white/10" />
                    )}
                    <span className={cn(
                       "text-sm font-medium",
                       processingStep > idx ? "text-text-primary" : "text-text-muted"
                    )}>
                      {step}
                    </span>
                  </motion.div>
                ))}
              </div>

              {processingStep === steps.length && (
                 <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-10"
                 >
                    <p className="text-success text-sm font-bold animate-bounce">Analysis Complete!</p>
                 </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <p className="text-center text-xs text-text-muted">
        Your data is encrypted and secure. By using InternIQ, you agree to our <span className="underline cursor-pointer">Privacy Policy</span>.
      </p>
    </div>
  )
}
