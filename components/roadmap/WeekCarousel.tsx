'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export function WeekCarousel({ items, className }: { items: React.ReactNode[]; className?: string }) {
  const scrollerRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  const count = items.length

  const updateActiveFromScroll = useCallback(() => {
    const el = scrollerRef.current
    if (!el || count === 0) return
    const first = el.children[0] as HTMLElement | undefined
    if (!first) return
    const w = first.offsetWidth
    const gap = 20
    const idx = Math.round(el.scrollLeft / Math.max(w + gap, 1))
    setActive(Math.max(0, Math.min(count - 1, idx)))
  }, [count])

  const scrollToIndex = useCallback(
    (i: number) => {
      const el = scrollerRef.current
      if (!el || count === 0) return
      const clamped = Math.max(0, Math.min(count - 1, i))
      const first = el.children[0] as HTMLElement | undefined
      if (!first) return
      const w = first.offsetWidth
      const gap = 20
      el.scrollTo({ left: clamped * (w + gap), behavior: 'smooth' })
      setActive(clamped)
    },
    [count]
  )

  useEffect(() => {
    const el = scrollerRef.current
    if (!el || count <= 1) return
    el.addEventListener('scroll', updateActiveFromScroll, { passive: true })
    updateActiveFromScroll()
    return () => el.removeEventListener('scroll', updateActiveFromScroll)
  }, [count, updateActiveFromScroll])

  if (count === 0) return null

  return (
    <div className={cn('relative', className)}>
      <p className="text-center text-[10px] font-bold uppercase tracking-widest text-text-muted mb-4">
        Swipe sideways · Week {active + 1} of {count}
      </p>

      {count > 1 && (
        <>
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="Previous week"
            onClick={() => scrollToIndex(active - 1)}
            disabled={active === 0}
            className="absolute left-0 top-[42%] z-20 -translate-y-1/2 h-11 w-11 rounded-full border-white/15 bg-background/90 backdrop-blur-sm hidden sm:flex"
          >
            <ChevronLeft className="w-5 h-5" />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="Next week"
            onClick={() => scrollToIndex(active + 1)}
            disabled={active >= count - 1}
            className="absolute right-0 top-[42%] z-20 -translate-y-1/2 h-11 w-11 rounded-full border-white/15 bg-background/90 backdrop-blur-sm hidden sm:flex"
          >
            <ChevronRight className="w-5 h-5" />
          </Button>
        </>
      )}

      <div
        ref={scrollerRef}
        className={cn(
          'flex gap-5 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-6 pt-1 px-1',
          '[scrollbar-width:thin] [&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-white/20'
        )}
        style={{ WebkitOverflowScrolling: 'touch' }}
      >
        {items.map((node, i) => (
          <div
            key={i}
            className="snap-center shrink-0 w-[min(100vw-2.5rem,28rem)] sm:w-[26rem] min-w-0"
          >
            {node}
          </div>
        ))}
      </div>

      {count > 1 && (
        <div className="flex justify-center gap-2 mt-1">
          {items.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Go to week ${i + 1}`}
              onClick={() => scrollToIndex(i)}
              className={cn(
                'h-2 rounded-full transition-all',
                i === active ? 'w-8 bg-primary' : 'w-2 bg-white/20 hover:bg-white/35'
              )}
            />
          ))}
        </div>
      )}
    </div>
  )
}
