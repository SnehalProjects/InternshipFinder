'use client'

import { useCallback, useState } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { Loader2, ArrowLeft, Mic, Sparkles, ChevronRight, CheckCircle2 } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { Button } from '@/components/ui/button'
import { SkillPill } from '@/components/ui/SkillPill'
import { cn } from '@/lib/utils'

export type InterviewQuestion = {
  type: string
  question: string
  ideal_answer_hints: string
}

export type InterviewEvaluation = {
  score: number
  strengths: string
  improvements: string
  better_answer: string
}

export type CompletedTurn = {
  question_index: number
  question_type: string
  question_text: string
  student_answer: string
  evaluation: InterviewEvaluation
}

type Phase = 'intro' | 'generating' | 'interview' | 'saving_summary' | 'summary' | 'error'

export type MockInterviewerProps = {
  internshipId: string
  jobTitle: string
  companyName: string
  skillsList: string[]
  guestSessionId: string | null
  isLoggedIn: boolean
}

function coerceEvaluation(raw: Record<string, unknown>): InterviewEvaluation {
  const score = Number(raw.score)
  return {
    score: Number.isFinite(score) ? Math.min(10, Math.max(1, Math.round(score))) : 0,
    strengths: typeof raw.strengths === 'string' ? raw.strengths : '',
    improvements: typeof raw.improvements === 'string' ? raw.improvements : '',
    better_answer: typeof raw.better_answer === 'string' ? raw.better_answer : '',
  }
}

export function MockInterviewer({
  internshipId,
  jobTitle,
  companyName,
  skillsList,
  guestSessionId,
  isLoggedIn,
}: MockInterviewerProps) {
  const [phase, setPhase] = useState<Phase>('intro')
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [questions, setQuestions] = useState<InterviewQuestion[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answerDraft, setAnswerDraft] = useState('')
  const [awaitingFeedback, setAwaitingFeedback] = useState(false)
  const [currentFeedback, setCurrentFeedback] = useState<InterviewEvaluation | null>(null)
  const [completedTurns, setCompletedTurns] = useState<CompletedTurn[]>([])
  const [summaryAvg, setSummaryAvg] = useState<number | null>(null)
  const [savedSessionId, setSavedSessionId] = useState<string | null>(null)

  const currentQuestion = questions[currentIndex]
  const isLast = questions.length > 0 && currentIndex >= questions.length - 1

  const startInterview = useCallback(async () => {
    setErrorMessage(null)
    setPhase('generating')
    try {
      const res = await fetch('/api/interview/generate-questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          job_title: jobTitle,
          company_name: companyName,
          skills_list: skillsList,
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        throw new Error(
          typeof data.message === 'string'
            ? data.message
            : typeof data.error === 'string'
              ? data.error
              : 'Could not generate questions'
        )
      }
      const q = data.questions
      if (!Array.isArray(q) || q.length === 0) {
        throw new Error('Invalid questions from server')
      }
      const normalized: InterviewQuestion[] = q.map((item: unknown) => {
        if (!item || typeof item !== 'object') {
          return { type: 'general', question: '', ideal_answer_hints: '' }
        }
        const o = item as Record<string, unknown>
        return {
          type: typeof o.type === 'string' ? o.type : 'general',
          question: typeof o.question === 'string' ? o.question : '',
          ideal_answer_hints: typeof o.ideal_answer_hints === 'string' ? o.ideal_answer_hints : '',
        }
      })
      setQuestions(normalized)
      setCurrentIndex(0)
      setAnswerDraft('')
      setCurrentFeedback(null)
      setCompletedTurns([])
      setPhase('interview')
    } catch (e) {
      setErrorMessage(e instanceof Error ? e.message : 'Something went wrong')
      setPhase('error')
    }
  }, [jobTitle, companyName, skillsList])

  const submitAnswer = useCallback(async () => {
    if (!currentQuestion?.question.trim() || !answerDraft.trim()) return
    setAwaitingFeedback(true)
    setErrorMessage(null)
    try {
      const res = await fetch('/api/interview/evaluate-answer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question_text: currentQuestion.question,
          student_answer: answerDraft.trim(),
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        throw new Error(
          typeof data.message === 'string'
            ? data.message
            : typeof data.error === 'string'
              ? data.error
              : 'Could not evaluate answer'
        )
      }
      const evaluation = coerceEvaluation(data as Record<string, unknown>)
      setCurrentFeedback(evaluation)
    } catch (e) {
      setErrorMessage(e instanceof Error ? e.message : 'Evaluation failed')
    } finally {
      setAwaitingFeedback(false)
    }
  }, [currentQuestion, answerDraft])

  const goToNextAfterFeedback = useCallback(async () => {
    if (!currentQuestion || !currentFeedback) return

    const turn: CompletedTurn = {
      question_index: currentIndex,
      question_type: currentQuestion.type,
      question_text: currentQuestion.question,
      student_answer: answerDraft.trim(),
      evaluation: currentFeedback,
    }
    const nextTurns = [...completedTurns, turn]

    if (!isLast) {
      setCompletedTurns(nextTurns)
      setCurrentIndex((i) => i + 1)
      setAnswerDraft('')
      setCurrentFeedback(null)
      return
    }

    setPhase('saving_summary')
    try {
      const body: Record<string, unknown> = {
        internship_id: internshipId,
        job_title: jobTitle,
        company_name: companyName,
        skills_list: skillsList,
        questions,
        turns: nextTurns.map((t) => ({
          question_index: t.question_index,
          question_type: t.question_type,
          question_text: t.question_text,
          student_answer: t.student_answer,
          evaluation: t.evaluation,
        })),
      }
      if (!isLoggedIn) {
        if (!guestSessionId) {
          throw new Error('Guest session not ready. Refresh and try again.')
        }
        body.session_id = guestSessionId
      }

      const res = await fetch('/api/interview/complete-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        throw new Error(typeof data.error === 'string' ? data.error : 'Could not save session')
      }
      setCompletedTurns(nextTurns)
      setSummaryAvg(
        typeof data.average_score === 'number' ? data.average_score : null
      )
      setSavedSessionId(typeof data.session_id === 'string' ? data.session_id : null)
      setPhase('summary')
    } catch (e) {
      setErrorMessage(e instanceof Error ? e.message : 'Save failed')
      setPhase('interview')
    }
  }, [
    currentQuestion,
    currentFeedback,
    answerDraft,
    currentIndex,
    isLast,
    completedTurns,
    internshipId,
    jobTitle,
    companyName,
    skillsList,
    questions,
    isLoggedIn,
    guestSessionId,
  ])

  if (phase === 'error') {
    return (
      <GlassCard className="border-danger/20 max-w-lg mx-auto">
        <p className="text-sm text-text-muted mb-4">{errorMessage}</p>
        <div className="flex gap-3">
          <Button variant="outline" className="rounded-xl" onClick={() => setPhase('intro')}>
            Back
          </Button>
          <Button className="rounded-xl" onClick={startInterview}>
            Retry
          </Button>
        </div>
      </GlassCard>
    )
  }

  if (phase === 'intro') {
    return (
      <GlassCard className="border-primary/15 max-w-2xl mx-auto">
        <div className="flex items-center gap-2 text-xs font-bold text-primary uppercase tracking-widest mb-4">
          <Mic className="w-4 h-4" />
          Mock interview
        </div>
        <h2 className="text-2xl md:text-3xl font-bold tracking-tight mb-2">
          {jobTitle}
        </h2>
        <p className="text-text-muted mb-6">
          at <span className="text-white font-semibold">{companyName}</span>
        </p>
        <p className="text-sm text-text-muted mb-4 leading-relaxed">
          You will answer <strong className="text-white">5 questions</strong> one at a time (behavioral,
          technical, and situational). After each answer you get concise AI feedback, then we save your
          session when you finish.
        </p>
        <div className="mb-6">
          <div className="flex items-center gap-2 text-xs font-bold text-text-muted uppercase tracking-wider mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            Skills we will focus on
          </div>
          <div className="flex flex-wrap gap-2">
            {skillsList.slice(0, 24).map((s) => (
              <SkillPill key={s} skill={s} level="strong" />
            ))}
          </div>
        </div>
        <Button
          className="rounded-xl font-bold h-12 px-8"
          onClick={startInterview}
          disabled={skillsList.length === 0}
        >
          Start mock interview
          <ChevronRight className="ml-2 w-4 h-4" />
        </Button>
      </GlassCard>
    )
  }

  if (phase === 'generating' || phase === 'saving_summary') {
    return (
      <GlassCard className="border-white/10 max-w-md mx-auto flex flex-col items-center gap-4 py-12">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
        <p className="text-sm text-text-muted">
          {phase === 'generating' ? 'Generating your interview questions…' : 'Saving your session…'}
        </p>
      </GlassCard>
    )
  }

  if (phase === 'summary') {
    return (
      <div className="space-y-6 max-w-3xl mx-auto">
        <GlassCard className="border-success/20">
          <div className="flex items-center gap-2 text-success mb-2">
            <CheckCircle2 className="w-5 h-5" />
            <span className="font-bold">Interview complete</span>
          </div>
          {summaryAvg !== null && (
            <p className="text-lg text-white font-semibold mb-1">
              Average score: <span className="text-primary">{summaryAvg}</span> / 10
            </p>
          )}
          {savedSessionId && (
            <p className="text-xs text-text-muted font-mono">Session: {savedSessionId}</p>
          )}
        </GlassCard>

        <div className="space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-widest text-text-muted">Your answers & feedback</h3>
          {completedTurns.map((t, i) => (
            <GlassCard key={i} className="border-white/5">
              <div className="text-[10px] font-bold uppercase text-primary mb-1">{t.question_type}</div>
              <p className="text-sm font-medium text-white/90 mb-2">{t.question_text}</p>
              <p className="text-xs text-text-muted mb-3">
                <span className="text-white/60">You said:</span> {t.student_answer}
              </p>
              <div className="grid gap-2 text-xs text-text-muted border-t border-white/5 pt-3">
                <p>
                  <span className="text-white font-semibold">Score:</span> {t.evaluation.score}/10
                </p>
                <p>
                  <span className="text-success font-semibold">Strengths:</span> {t.evaluation.strengths}
                </p>
                <p>
                  <span className="text-warning font-semibold">Improve:</span> {t.evaluation.improvements}
                </p>
                <p>
                  <span className="text-primary font-semibold">Stronger answer:</span>{' '}
                  {t.evaluation.better_answer}
                </p>
              </div>
            </GlassCard>
          ))}
        </div>

        <Button asChild variant="outline" className="rounded-xl">
          <Link href="/dashboard">← Back to dashboard</Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between text-xs text-text-muted">
        <span>
          Question {currentIndex + 1} of {questions.length}
        </span>
        <span className="capitalize">{currentQuestion?.type ?? ''}</span>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex + (currentFeedback ? '-fb' : '-q')}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.25 }}
        >
          {!currentFeedback ? (
            <GlassCard className="border-white/10">
              <h3 className="text-lg md:text-xl font-semibold leading-snug mb-4">
                {currentQuestion?.question}
              </h3>
              {currentQuestion?.ideal_answer_hints ? (
                <p className="text-xs text-text-muted mb-4 italic">
                  Hint: {currentQuestion.ideal_answer_hints}
                </p>
              ) : null}
              <textarea
                className={cn(
                  'w-full min-h-[140px] rounded-xl bg-black/30 border border-white/10',
                  'px-4 py-3 text-sm text-white placeholder:text-white/30',
                  'focus:outline-none focus:ring-2 focus:ring-primary/40 resize-y'
                )}
                placeholder="Type your answer…"
                value={answerDraft}
                onChange={(e) => setAnswerDraft(e.target.value)}
                disabled={awaitingFeedback}
              />
              {errorMessage && (
                <p className="text-xs text-danger mt-2">{errorMessage}</p>
              )}
              <Button
                className="mt-4 rounded-xl font-bold"
                onClick={submitAnswer}
                disabled={awaitingFeedback || !answerDraft.trim()}
              >
                {awaitingFeedback ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Getting feedback…
                  </>
                ) : (
                  'Submit answer'
                )}
              </Button>
            </GlassCard>
          ) : (
            <GlassCard className="border-primary/20">
              <div className="text-xs font-bold uppercase tracking-widest text-primary mb-2">Feedback</div>
              <p className="text-2xl font-bold text-white mb-4">
                Score: <span className="text-primary">{currentFeedback.score}</span>/10
              </p>
              <div className="space-y-3 text-sm text-text-muted">
                <p>
                  <span className="text-success font-semibold">Strengths:</span> {currentFeedback.strengths}
                </p>
                <p>
                  <span className="text-warning font-semibold">Improvements:</span>{' '}
                  {currentFeedback.improvements}
                </p>
                <p>
                  <span className="text-white font-semibold">Example answer:</span>{' '}
                  {currentFeedback.better_answer}
                </p>
              </div>
              {errorMessage && (
                <p className="text-xs text-danger mt-4">{errorMessage}</p>
              )}
              <Button className="mt-6 rounded-xl font-bold" onClick={goToNextAfterFeedback}>
                {isLast ? 'Finish & save session' : 'Next question'}
                <ChevronRight className="ml-2 w-4 h-4" />
              </Button>
            </GlassCard>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
