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

/** Short / ambiguous catalog names: only keep from MiniLM if the resume text clearly mentions them. */
const SEMANTIC_REQUIRES_KEYWORD_TOO = new Set([
  'Go',
  'Android',
  'SQL',
  'Git',
  'C++',
  'C#',
  'Rust',
  'Swift',
  'Kotlin',
  'PHP',
])

function cleanText(s: string): string {
  return s.replace(/\s+/g, ' ').trim()
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/** True if `skill` appears as an intentional mention, not as a substring (e.g. Go≠MongoDB) or tool noise (Android Studio≠Android). */
export function skillMentionedInText(skill: string, resumeLower: string): boolean {
  const key = skill.toLowerCase()
  if (key === 'go') return /\bgo(?:lang)?\b/i.test(resumeLower)
  if (key === 'android') return /\bandroid\b(?!\s+studio)/i.test(resumeLower)
  if (key === 'c++') return /\bc\+\+\b/i.test(resumeLower)
  if (key === 'c#') return /\bc#\b/i.test(resumeLower)
  if (key === '.net') return /(?<![a-z0-9])\.net(?![a-z0-9])/i.test(resumeLower)
  if (key === 'ui/ux')
    return new RegExp(String.raw`\bui\s*/\s*ux\b|\bui/ux\b`, 'i').test(resumeLower)
  if (key === 'rest api')
    return /\brest\s+apis?\b|\brestful\s+apis?\b|\brest\s+api\b/i.test(resumeLower)
  if (key === 'machine learning') return /\bmachine\s+learning\b/i.test(resumeLower)
  if (key === 'deep learning') return /\bdeep\s+learning\b/i.test(resumeLower)
  if (key === 'artificial intelligence')
    return /\bartificial\s+intelligence\b/i.test(resumeLower)
  if (key === 'node.js') return /\bnode\.js\b/i.test(resumeLower)
  if (key === 'next.js') return /\bnext\.js\b/i.test(resumeLower)
  if (key === 'express.js') return /\bexpress\.js\b/i.test(resumeLower)
  if (key === 'tailwind css') return /\btailwind\s+css\b|\btailwindcss\b/i.test(resumeLower)
  if (key === 'spring boot') return /\bspring\s+boot\b/i.test(resumeLower)
  if (key === 'data analysis') return /\bdata\s+analysis\b/i.test(resumeLower)

  if (skill.includes(' ')) {
    const parts = skill.split(/\s+/).map(escapeRegExp).join('\\s+')
    return new RegExp(`(?<![a-z0-9])${parts}(?![a-z0-9])`, 'i').test(resumeLower)
  }

  const esc = escapeRegExp(skill)
  return new RegExp(`(?<![a-z0-9])${esc}(?![a-z0-9])`, 'i').test(resumeLower)
}

function keywordHits(text: string): Set<string> {
  const lower = text.toLowerCase()
  const found = new Set<string>()
  for (const skill of SKILL_CATALOG) {
    if (skillMentionedInText(skill, lower)) found.add(skill)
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

/** Keyword boundaries + MiniLM semantic similarity; ambiguous skills need text evidence, not embedding alone. */
export async function extractSkillsFromText(resumeText: string): Promise<ExtractedSkillsResult> {
  const text = cleanText(resumeText)
  const slice = text.slice(0, 8000)
  const lower = slice.toLowerCase()
  const kw = keywordHits(slice)
  const resumeEmb = await getEmbedding(slice)
  const skillMap = await getSkillEmbeddingMap(SKILL_CATALOG)
  const semantic = new Set<string>()
  for (const skill of SKILL_CATALOG) {
    const sv = skillMap.get(skill)
    if (!sv) continue
    if (cosineSimilarity(resumeEmb, sv) < SEMANTIC_THRESHOLD) continue
    if (SEMANTIC_REQUIRES_KEYWORD_TOO.has(skill) && !skillMentionedInText(skill, lower)) {
      continue
    }
    semantic.add(skill)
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
