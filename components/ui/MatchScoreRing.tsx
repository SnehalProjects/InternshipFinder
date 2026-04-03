'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

interface MatchScoreRingProps {
  score: number
  size?: number
  strokeWidth?: number
}

export function MatchScoreRing({ score, size = 60, strokeWidth = 5 }: MatchScoreRingProps) {
  const [animatedScore, setAnimatedScore] = useState(0)
  const radius = (size - strokeWidth) / 2
  const circumference = radius * 2 * Math.PI
  const offset = circumference - (animatedScore / 100) * circumference

  const getColor = (s: number) => {
    if (s >= 80) return '#00E676'
    if (s >= 50) return '#FFB300'
    return '#FF4444'
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      setAnimatedScore(score)
    }, 100)
    return () => clearTimeout(timer)
  }, [score])

  const color = getColor(score)

  return (
    <div className="relative flex items-center justify-center group" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="transform -rotate-90">
        {/* Background Track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="rgba(255,255,255,0.05)"
          strokeWidth={strokeWidth}
          fill="transparent"
        />
        {/* Progress Ring */}
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color}
          strokeWidth={strokeWidth}
          fill="transparent"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.2, ease: "easeOut" }}
          strokeLinecap="round"
          style={{
            filter: `drop-shadow(0 0 4px ${color})`
          }}
        />
      </svg>
      
      {/* 3D Depth Inner Glow */}
      <div 
        className="absolute inset-[4px] rounded-full bg-surface shadow-[inset_0_2px_4px_rgba(0,0,0,0.5)] flex items-center justify-center"
      >
        <span 
          className="text-xs font-bold font-mono transition-colors duration-500"
          style={{ color }}
        >
          {Math.round(animatedScore)}%
        </span>
      </div>
    </div>
  )
}
