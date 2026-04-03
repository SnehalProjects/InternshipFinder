import { cosineSimilarity } from '@/lib/local/cosine'
import { getEmbedding, getSkillEmbeddingMap } from '@/lib/local/minilm'
import { SKILL_CATALOG } from '@/lib/local/skills-catalog'

export interface ExtractedSkillsResult {
  skills: string[]
  domains: string[]
  experience_level: 'beginner' | 'intermediate' | 'advanced'
  summary: string
}

const SEMANTIC_THRESHOLD = 0.34

function cleanText(s: string): string {
  return s.replace(/\s+/g, ' ').trim()
}

function keywordHits(text: string): Set<string> {
  const lower = text.toLowerCase()
  const found = new Set<string>()
  for (const skill of SKILL_CATALOG) {
    const needle = skill.toLowerCase()
    if (lower.includes(needle)) {
      found.add(skill)
    }
  }
  return found
}

function inferExperienceLevel(text: string): 'beginner' | 'intermediate' | 'advanced' {
  const t = text.toLowerCase()
  if (/\b(10\+|15\+|senior|lead|principal|staff)\b/.test(t)) return 'advanced'
  if (/\b(5\+ years|6\+ years|7\+ years)\b/.test(t)) return 'advanced'
  if (/\b(2\+ years|3\+ years|4\+ years)\b/.test(t)) return 'intermediate'
  if (/\b(intern|internship|fresher|graduate|student)\b/.test(t)) return 'beginner'
  return 'intermediate'
}

function inferDomains(skills: string[]): string[] {
  const d = new Set<string>()
  const s = skills.join(' ').toLowerCase()
  if (/react|next|html|css|flutter|figma|ui|tailwind|bootstrap/.test(s)) {
    d.add('frontend development')
  }
  if (/node|express|spring|postgres|mongo|sql|rest|graphql|api/.test(s)) {
    d.add('backend development')
  }
  if (/machine|deep learning|tensorflow|pytorch|ai\b/.test(s)) {
    d.add('machine learning')
  }
  if (/aws|azure|gcp|docker|kubernetes/.test(s)) {
    d.add('cloud & devops')
  }
  return [...d].slice(0, 5)
}

function buildSummary(skills: string[], level: string, raw: string): string {
  const top = skills.slice(0, 8).join(', ')
  const extra = skills.length > 8 ? ` and ${skills.length - 8} more` : ''
  const proj = /\b(project|built|developed|implemented)\b/i.test(raw)
  const intern = /\b(internship|intern)\b/i.test(raw)
  return (
    `Identified ${skills.length} skills: ${top}${extra}. ` +
    `Experience level appears ${level}. ` +
    (proj ? 'The resume mentions project work or hands-on development. ' : '') +
    (intern ? 'Prior internship or professional experience is indicated.' : '')
  )
}

/** Keyword + MiniLM semantic similarity against skill catalog. */
export async function extractSkillsFromText(resumeText: string): Promise<ExtractedSkillsResult> {
  const text = cleanText(resumeText)
  const slice = text.slice(0, 8000)
  const kw = keywordHits(slice)
  const resumeEmb = await getEmbedding(slice)
  const skillMap = await getSkillEmbeddingMap(SKILL_CATALOG)
  const semantic = new Set<string>()
  for (const skill of SKILL_CATALOG) {
    const sv = skillMap.get(skill)
    if (!sv) continue
    if (cosineSimilarity(resumeEmb, sv) >= SEMANTIC_THRESHOLD) {
      semantic.add(skill)
    }
  }
  const merged = [...new Set([...kw, ...semantic])]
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
