import { cosineSimilarity } from '@/lib/local/cosine'
import { parsePgVector } from '@/lib/vector-utils'

export type InternshipDbRow = {
  id: string
  title?: string | null
  company?: string | null
  location?: string | null
  required_skills?: unknown
  description?: string | null
  embedding?: unknown
}

/** Normalize Supabase `required_skills` whether stored as jsonb, text[], or string. */
export function normalizeRequiredSkills(raw: unknown): string[] {
  if (raw == null) return []
  if (Array.isArray(raw)) {
    return raw.map((x) => String(x).trim()).filter(Boolean)
  }
  if (typeof raw === 'object') {
    const vals = Object.values(raw as Record<string, unknown>).filter(
      (v) => typeof v === 'string' || typeof v === 'number'
    )
    if (vals.length > 0) {
      return vals.map((v) => String(v).trim()).filter(Boolean)
    }
  }
  if (typeof raw === 'string') {
    const t = raw.trim()
    if (!t) return []
    if (t.startsWith('[')) {
      try {
        const p = JSON.parse(t) as unknown
        if (Array.isArray(p)) {
          return p.map((x) => String(x).trim()).filter(Boolean)
        }
      } catch {
        /* fall through */
      }
    }
    return t
      .split(/[,;|]/)
      .map((s) => s.trim())
      .filter(Boolean)
  }
  return []
}

/** 0–1: how much of `required` is covered by user skills (case-insensitive, light fuzzy). */
export function skillOverlapScore(userSkills: string[], required: string[]): number {
  if (required.length === 0) {
    return 0.25
  }
  const users = userSkills.map((s) => s.toLowerCase().trim()).filter(Boolean)
  const uSet = new Set(users)
  let hits = 0
  for (const r of required) {
    const rl = r.toLowerCase().trim()
    if (!rl) continue
    if (uSet.has(rl)) {
      hits += 1
      continue
    }
    let matched = false
    for (const u of users) {
      if (u === rl || u.includes(rl) || rl.includes(u)) {
        matched = true
        break
      }
    }
    if (matched) hits += 1
  }
  return hits / required.length
}

export type RankedInternship = InternshipDbRow & {
  normalizedRequired: string[]
  skillScore: number
  vectorScore: number
  hybridScore: number
  hasEmbedding: boolean
}

/**
 * Rank internships: combines required_skills overlap with MiniLM cosine when embeddings align (384-d).
 * Does not depend on SQL RPC thresholds — always returns best ordering for `limit` rows.
 */
export function rankInternshipsHybrid(
  rows: InternshipDbRow[],
  userSkills: string[],
  userEmbedding: number[],
  opts?: { limit?: number; vectorWeight?: number }
): RankedInternship[] {
  const limit = opts?.limit ?? 50
  const wVec = opts?.vectorWeight ?? 0.5
  const wSkill = 1 - wVec

  const ranked: RankedInternship[] = rows.map((row) => {
    const normalizedRequired = normalizeRequiredSkills(row.required_skills)
    const skillScore = skillOverlapScore(userSkills, normalizedRequired)
    const emb = parsePgVector(row.embedding)
    const dimOk =
      emb != null &&
      userEmbedding.length > 0 &&
      emb.length === userEmbedding.length
    const vectorScore = dimOk ? Math.max(0, Math.min(1, cosineSimilarity(userEmbedding, emb!))) : 0
    const hasEmbedding = Boolean(dimOk)
    const hybridScore = hasEmbedding
      ? wSkill * skillScore + wVec * vectorScore
      : skillScore

    return {
      ...row,
      normalizedRequired,
      skillScore,
      vectorScore,
      hybridScore,
      hasEmbedding,
    }
  })

  ranked.sort((a, b) => b.hybridScore - a.hybridScore)
  return ranked.slice(0, limit)
}
