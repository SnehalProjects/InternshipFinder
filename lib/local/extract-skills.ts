import { keywordHits, inferExperienceLevel, inferDomains, buildSummary, cleanText } from './extraction-helpers'

export interface ExtractedSkillsResult {
  skills: string[]
  domains: string[]
  experience_level: 'beginner' | 'intermediate' | 'advanced'
  summary: string
}

/** Keyword boundaries for technical catalog; ensures high performance on Vercel without timeouts. */
export async function extractSkillsFromText(resumeText: string): Promise<ExtractedSkillsResult> {
  const text = cleanText(resumeText)
  const slice = text.slice(0, 8000)
  
  // High-performance keyword matching
  const mergedKeywords = keywordHits(slice)
  const merged = [...mergedKeywords]
  merged.sort()
  
  const experience_level = inferExperienceLevel(text)
  const domains = inferDomains(merged)
  const summary = buildSummary(merged, experience_level, text)
  
  return {
    skills: merged.slice(0, 28),
    domains,
    experience_level,
    summary,
  }
}
