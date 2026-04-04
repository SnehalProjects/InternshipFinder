'use client'

import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { HelpCircle, MessageCircle, Send, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const SUGGESTED = [
  'Why is my week less hours than my slider?',
  'What does regenerate do?',
  'How do I track progress?',
  'Are resources free?',
]

const FAQ: { keywords: string[]; answer: string }[] = [
  {
    keywords: ['hour', 'slider', '10', '6', 'weekly', 'target', 'budget', 'time'],
    answer:
      'Your slider sets a weekly study budget (max hours we pack into one week). Each week also shows “content hours” — the sum of estimated hours for the skills in that week. One skill might be 6h while your budget is 10h: you can use the extra time for deeper practice, repeats, or stretch goals.',
  },
  {
    keywords: ['regenerate', 'reshuffle', 'again', 'change hours'],
    answer:
      'Regenerate rebuilds weeks from your saved missing skills using the current “hours per week” value. Progress checkmarks are stored in the database; regenerating replaces the plan text but keeps your roadmap row — use it when you change weekly hours.',
  },
  {
    keywords: ['progress', 'complete', 'check', 'percent', 'done'],
    answer:
      'Mark each week complete when you finish the mini project and core resources. Overall progress is completed weeks ÷ total weeks. You can mark a week incomplete again if you want to revisit it.',
  },
  {
    keywords: ['resource', 'youtube', 'doc', 'website', 'link', 'free'],
    answer:
      'We link to public docs and YouTube search or official tutorials. We do not call external AI for answers — this panel uses fixed help text only.',
  },
  {
    keywords: ['roadmap', 'what is', 'how', 'work'],
    answer:
      'The roadmap is rule-based: your missing skills are ordered, matched to curated resources, and split across weeks up to your weekly hour limit. No OpenAI or paid AI APIs are used in this flow.',
  },
]

function answerForMessage(text: string): string {
  const t = text.trim().toLowerCase()
  if (!t) return 'Ask something, or tap a suggested question below.'

  for (const row of FAQ) {
    if (row.keywords.some((k) => t.includes(k))) return row.answer
  }

  return (
    'I match simple keywords only (not a full chatbot). Try: hours vs slider, regenerate, progress, or resources. ' +
    'For bugs or account issues, check your Supabase project and dashboard.'
  )
}

export function RoadmapHelpPanel() {
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState<{ role: 'user' | 'help'; text: string }[]>([
    {
      role: 'help',
      text: 'Quick help — answers are rule-based (no AI). Ask about hours, progress, or resources.',
    },
  ])

  function send(text: string) {
    const trimmed = text.trim()
    if (!trimmed) return
    setMessages((m) => [...m, { role: 'user', text: trimmed }, { role: 'help', text: answerForMessage(trimmed) }])
    setInput('')
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-6 right-6 z-[90] flex h-14 w-14 items-center justify-center rounded-full bg-primary text-white shadow-lg shadow-primary/40 hover:bg-primary/90 transition-transform hover:scale-105"
        aria-label="Open roadmap help"
      >
        <MessageCircle className="w-6 h-6" />
      </button>

      <AnimatePresence>
        {open && (
          <>
            <motion.button
              type="button"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[95] bg-black/60 backdrop-blur-sm sm:bg-black/40"
              aria-label="Close help"
              onClick={() => setOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 24, scale: 0.98 }}
              className={cn(
                'fixed z-[96] flex flex-col glass border border-white/10 shadow-2xl',
                'bottom-0 left-0 right-0 max-h-[min(85dvh,520px)] rounded-t-3xl sm:bottom-6 sm:right-6 sm:left-auto sm:w-full sm:max-w-md sm:rounded-3xl'
              )}
            >
              <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
                <div className="flex items-center gap-2 text-sm font-bold">
                  <HelpCircle className="w-4 h-4 text-primary" />
                  Roadmap quick help
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-full p-2 hover:bg-white/10 text-text-muted"
                  aria-label="Close"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 min-h-0">
                {messages.map((msg, i) => (
                  <div
                    key={i}
                    className={cn(
                      'rounded-2xl px-3 py-2 text-sm leading-relaxed',
                      msg.role === 'user'
                        ? 'ml-6 bg-primary/20 text-white border border-primary/30'
                        : 'mr-4 bg-white/5 text-text-muted border border-white/10'
                    )}
                  >
                    {msg.text}
                  </div>
                ))}
              </div>

              <div className="border-t border-white/10 px-3 py-2 flex flex-wrap gap-2">
                {SUGGESTED.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => send(s)}
                    className="text-[10px] font-semibold rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-text-muted hover:border-primary/40 hover:text-primary transition-colors"
                  >
                    {s}
                  </button>
                ))}
              </div>

              <form
                className="flex gap-2 border-t border-white/10 p-3"
                onSubmit={(e) => {
                  e.preventDefault()
                  send(input)
                }}
              >
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Type a question…"
                  className="flex-1 min-w-0 h-11 rounded-xl bg-white/5 border border-white/10 px-3 text-sm focus:outline-none focus:border-primary/40"
                />
                <Button type="submit" size="icon" className="h-11 w-11 shrink-0 rounded-xl" aria-label="Send">
                  <Send className="w-4 h-4" />
                </Button>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  )
}
