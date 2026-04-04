'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Bot, MessageCircle, Send, X, Sparkles, Loader2, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

type Message = {
  id: string
  role: 'user' | 'assistant'
  content: string
  isStreaming?: boolean
}

const SUGGESTED = [
  'How should I plan my study time?',
  'What does regenerate do?',
  'Tips to stay consistent?',
  'How do I track my progress?',
  'How to fill skill gaps fast?',
]

const WELCOME_MESSAGE: Message = {
  id: 'welcome',
  role: 'assistant',
  content:
    "Hey! 👋 I'm your **Roadmap AI Assistant** powered by Llama 3.1. Ask me anything about your learning plan, study strategies, skill gaps, or career tips!",
}

export function RoadmapHelpPanel() {
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState<Message[]>([WELCOME_MESSAGE])
  const [isLoading, setIsLoading] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const scrollToBottom = useCallback(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [])

  useEffect(() => {
    scrollToBottom()
  }, [messages, scrollToBottom])

  useEffect(() => {
    if (open && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 300)
    }
  }, [open])

  async function sendMessage(text: string) {
    const trimmed = text.trim()
    if (!trimmed || isLoading) return

    const userMsg: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: trimmed,
    }

    const assistantMsg: Message = {
      id: `assistant-${Date.now()}`,
      role: 'assistant',
      content: '',
      isStreaming: true,
    }

    setMessages((prev) => [...prev, userMsg, assistantMsg])
    setInput('')
    setIsLoading(true)

    try {
      const chatHistory = [...messages.filter((m) => m.id !== 'welcome'), userMsg].map(
        (m) => ({
          role: m.role,
          content: m.content,
        })
      )

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: chatHistory }),
      })

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}))
        throw new Error(errData.error || `Request failed (${response.status})`)
      }

      const reader = response.body?.getReader()
      if (!reader) throw new Error('No response stream')

      const decoder = new TextDecoder()
      let buffer = ''
      let fullContent = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n')
        buffer = lines.pop() || ''

        for (const line of lines) {
          const trimmedLine = line.trim()
          if (!trimmedLine || !trimmedLine.startsWith('data: ')) continue
          const data = trimmedLine.slice(6)
          if (data === '[DONE]') continue

          try {
            const parsed = JSON.parse(data)
            if (parsed.content) {
              fullContent += parsed.content
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantMsg.id
                    ? { ...m, content: fullContent, isStreaming: true }
                    : m
                )
              )
            }
          } catch {
            // skip malformed chunks
          }
        }
      }

      // Mark streaming as done
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantMsg.id
            ? { ...m, content: fullContent || "Sorry, I couldn't generate a response.", isStreaming: false }
            : m
        )
      )
    } catch (err) {
      const errorText =
        err instanceof Error ? err.message : 'Something went wrong. Please try again.'
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantMsg.id
            ? { ...m, content: `⚠️ ${errorText}`, isStreaming: false }
            : m
        )
      )
    } finally {
      setIsLoading(false)
    }
  }

  function resetChat() {
    setMessages([WELCOME_MESSAGE])
    setInput('')
    setIsLoading(false)
  }

  function renderMarkdown(text: string) {
    // Simple inline markdown: bold, inline code, line breaks
    return text.split('\n').map((line, i) => {
      const parts = line.split(/(\*\*.*?\*\*|`.*?`)/g).map((part, j) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return (
            <strong key={j} className="font-bold text-white">
              {part.slice(2, -2)}
            </strong>
          )
        }
        if (part.startsWith('`') && part.endsWith('`')) {
          return (
            <code
              key={j}
              className="bg-white/10 text-secondary px-1.5 py-0.5 rounded text-[11px] font-mono"
            >
              {part.slice(1, -1)}
            </code>
          )
        }
        return <span key={j}>{part}</span>
      })

      return (
        <span key={i}>
          {parts}
          {i < text.split('\n').length - 1 && <br />}
        </span>
      )
    })
  }

  return (
    <>
      {/* Floating action button */}
      <motion.button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-6 right-6 z-[90] flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-primary to-secondary text-white shadow-lg shadow-primary/40 hover:shadow-primary/60 transition-all hover:scale-110"
        aria-label="Open AI chat assistant"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
      >
        <MessageCircle className="w-6 h-6" />
        {/* Pulse ring */}
        <span className="absolute inset-0 rounded-full bg-primary/30 animate-ping opacity-40" />
      </motion.button>

      <AnimatePresence>
        {open && (
          <>
            {/* Backdrop */}
            <motion.button
              type="button"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[95] bg-black/60 backdrop-blur-sm sm:bg-black/40"
              aria-label="Close chat"
              onClick={() => setOpen(false)}
            />

            {/* Chat panel */}
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 24, scale: 0.98 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className={cn(
                'fixed z-[96] flex flex-col overflow-hidden',
                'bg-[#0d0d24]/95 backdrop-blur-xl border border-white/10 shadow-2xl shadow-primary/10',
                'bottom-0 left-0 right-0 h-[min(90dvh,600px)] rounded-t-3xl',
                'sm:bottom-6 sm:right-6 sm:left-auto sm:w-full sm:max-w-[420px] sm:rounded-3xl sm:h-[min(85dvh,600px)]'
              )}
            >
              {/* Header */}
              <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5 bg-white/[0.02]">
                <div className="flex items-center gap-2.5">
                  <div className="relative flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-secondary">
                    <Bot className="w-4 h-4 text-white" />
                    <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-success border-2 border-[#0d0d24]" />
                  </div>
                  <div>
                    <span className="text-sm font-bold block leading-tight">Roadmap AI</span>
                    <span className="text-[10px] text-text-muted font-medium">
                      Llama 3.1 · 8B
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={resetChat}
                    className="rounded-xl p-2 hover:bg-white/10 text-text-muted hover:text-white transition-colors"
                    aria-label="Reset chat"
                    title="Reset conversation"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="rounded-xl p-2 hover:bg-white/10 text-text-muted hover:text-white transition-colors"
                    aria-label="Close"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Messages */}
              <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-3 min-h-0 scroll-smooth">
                {messages.map((msg) => (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                    className={cn('flex', msg.role === 'user' ? 'justify-end' : 'justify-start')}
                  >
                    <div
                      className={cn(
                        'max-w-[85%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed',
                        msg.role === 'user'
                          ? 'bg-primary/20 text-white border border-primary/30 rounded-br-md'
                          : 'bg-white/[0.04] text-gray-300 border border-white/[0.08] rounded-bl-md'
                      )}
                    >
                      {msg.role === 'assistant' ? (
                        <div className="space-y-1">
                          {renderMarkdown(msg.content)}
                          {msg.isStreaming && (
                            <span className="inline-block w-1.5 h-4 bg-primary/80 rounded-sm animate-pulse ml-0.5 align-middle" />
                          )}
                        </div>
                      ) : (
                        msg.content
                      )}
                    </div>
                  </motion.div>
                ))}

                {isLoading && messages[messages.length - 1]?.content === '' && (
                  <div className="flex justify-start">
                    <div className="bg-white/[0.04] border border-white/[0.08] rounded-2xl rounded-bl-md px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Loader2 className="w-3.5 h-3.5 text-primary animate-spin" />
                        <span className="text-xs text-text-muted">Thinking…</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Suggested questions */}
              <div className="border-t border-white/[0.06] px-3 py-2 flex flex-wrap gap-1.5 bg-white/[0.01]">
                {SUGGESTED.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => sendMessage(s)}
                    disabled={isLoading}
                    className="text-[10px] font-semibold rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-text-muted hover:border-primary/40 hover:text-primary hover:bg-primary/5 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    {s}
                  </button>
                ))}
              </div>

              {/* Input */}
              <form
                className="flex gap-2 border-t border-white/10 p-3 bg-white/[0.02]"
                onSubmit={(e) => {
                  e.preventDefault()
                  sendMessage(input)
                }}
              >
                <input
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask anything about your roadmap…"
                  disabled={isLoading}
                  className="flex-1 min-w-0 h-11 rounded-xl bg-white/5 border border-white/10 px-4 text-sm text-white placeholder:text-text-muted/60 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/20 transition-all disabled:opacity-50"
                />
                <Button
                  type="submit"
                  size="icon"
                  disabled={isLoading || !input.trim()}
                  className={cn(
                    'h-11 w-11 shrink-0 rounded-xl transition-all',
                    input.trim()
                      ? 'bg-gradient-to-r from-primary to-secondary hover:opacity-90 shadow-lg shadow-primary/20'
                      : 'bg-white/5 text-text-muted'
                  )}
                  aria-label="Send"
                >
                  {isLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                </Button>
              </form>

              {/* Powered by badge */}
              <div className="flex items-center justify-center gap-1.5 py-1.5 border-t border-white/[0.04] bg-white/[0.01]">
                <Sparkles className="w-3 h-3 text-primary/60" />
                <span className="text-[9px] text-text-muted/50 font-medium tracking-wide">
                  Powered by Groq · Llama 3.1 8B
                </span>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  )
}
