import { cosineSimilarity } from '@/lib/local/cosine'

export interface InternshipRow {
  id: string
  title: string
  company: string
  location: string | null
  required_skills: string[] | null
  description: string | null
  similarity: number
}

export interface MatchAnalysisRow {
  internship_id: string
  title: string
  company: string
  location: string | null
  role_tag: string
  overall_pct: number
  required_match_pct: number
  preferred_match_pct: number
  semantic_fit_pct: number
  matched_skills: string[]
  missing_skills: string[]
  bonus_skills: string[]
  insight: string
}

function normSkill(s: string): string {
  return s.trim().toLowerCase()
}

function overlapRequired(userSkills: string[], required: string[]): {
  matched: string[]
  missing: string[]
  requiredPct: number
} {
  const user = new Map(userSkills.map((s) => [normSkill(s), s]))
  const matched: string[] = []
  const missing: string[] = []
  for (const r of required) {
    const key = normSkill(r)
    const hit = [...user.entries()].find(([k]) => k === key || k.includes(key) || key.includes(k))
    if (hit) {
      matched.push(hit[1])
    } else {
      missing.push(r)
    }
  }
  const reqLen = Math.max(required.length, 1)
  const requiredPct = Math.round((matched.length / reqLen) * 100)
  return { matched, missing, requiredPct }
}

export function buildMatchAnalyses(
  userSkills: string[],
  rows: InternshipRow[],
  userEmbedding: number[],
  internshipEmbeddings: Map<string, number[]>
): MatchAnalysisRow[] {
  return rows.map((row) => {
    const req = row.required_skills ?? []
    const { matched, missing, requiredPct } = overlapRequired(userSkills, req)
    const bonus = userSkills.filter(
      (u) => !req.some((r) => normSkill(r) === normSkill(u))
    )

    const emb = internshipEmbeddings.get(row.id)
    let semanticCos = row.similarity
    if (emb && userEmbedding.length === emb.length) {
      semanticCos = cosineSimilarity(userEmbedding, emb)
    }
    const semanticPct = Math.round(Math.max(0, Math.min(1, semanticCos)) * 100)
    const preferredPct = Math.round((requiredPct * 0.55 + semanticPct * 0.45))
    const overall = Math.round(requiredPct * 0.55 + semanticPct * 0.45)

    const insight =
      `You match ${matched.length}/${Math.max(req.length, 1)} required skills for ${row.title}` +
      (missing.length ? `; missing: ${missing.slice(0, 4).join(', ')}` : '') +
      (bonus.length ? `. Bonus strengths: ${bonus.slice(0, 3).join(', ')}.` : '.')

    return {
      internship_id: row.id,
      title: row.title,
      company: row.company,
      location: row.location,
      role_tag: row.title.split(/[\/\-\|]/)[0]?.trim() ?? row.title,
      overall_pct: Math.min(100, overall),
      required_match_pct: Math.min(100, requiredPct),
      preferred_match_pct: Math.min(100, preferredPct),
      semantic_fit_pct: semanticPct,
      matched_skills: matched,
      missing_skills: missing,
      bonus_skills: bonus.slice(0, 8),
      insight,
    }
  })
}

export interface RoadmapStep {
  step: number
  skill: string
  type: string
  duration: string
  description: string
}

export function buildRoadmap(topMissing: string[], jobTitle: string): RoadmapStep[] {
  return topMissing.slice(0, 3).map((skill, i) => ({
    step: i + 1,
    skill,
    type: 'PROJECT',
    duration: '1–2 weeks',
    description: `Study ${skill} fundamentals using official documentation and ship one small project you can link on your resume — focused on ${jobTitle}.`,
  }))
}
