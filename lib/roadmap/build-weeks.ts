import type { RoadmapResource, RoadmapWeek } from '@/lib/roadmap/types'
import { SKILL_PROGRESSION_ORDER } from '@/lib/roadmap/skill-order'
import { genericProject, genericResources } from '@/lib/roadmap/fallback-resources'
import { enrichWeekCopy } from '@/lib/roadmap/week-copy'

export const MAX_ROADMAP_WEEKS = 8

export type SkillResourceRow = {
  skill: string
  estimated_hours: number
  resources: RoadmapResource[]
  project: string
}

export function normalizeSkillKey(s: string): string {
  return s.trim().toLowerCase()
}

function sortKeys(keys: string[]): string[] {
  const order = new Map(SKILL_PROGRESSION_ORDER.map((k, i) => [k, i]))
  return [...keys].sort((a, b) => {
    const ia = order.get(a) ?? 1000
    const ib = order.get(b) ?? 1000
    if (ia !== ib) return ia - ib
    return a.localeCompare(b)
  })
}

/** Map normalized key → display label from original gap strings. */
export function orderedSkillEntries(missingSkills: string[]): { key: string; display: string }[] {
  const displayByKey = new Map<string, string>()
  for (const raw of missingSkills) {
    const k = normalizeSkillKey(raw)
    if (!k) continue
    if (!displayByKey.has(k)) displayByKey.set(k, raw.trim())
  }
  const keys = sortKeys([...displayByKey.keys()])
  return keys.map((key) => ({ key, display: displayByKey.get(key)! }))
}

function dedupeResources(list: RoadmapResource[]): RoadmapResource[] {
  const seen = new Set<string>()
  const out: RoadmapResource[] = []
  for (const r of list) {
    const u = r.url.trim()
    if (!u || seen.has(u)) continue
    seen.add(u)
    out.push({
      type: r.type === 'youtube' ? 'youtube' : 'docs',
      title: r.title,
      url: r.url,
    })
  }
  return out.slice(0, 12)
}

type BucketRow = {
  key: string
  display: string
  hours: number
  resources: RoadmapResource[]
  project: string
}

export function buildRoadmapWeeks(
  missingSkills: string[],
  hoursPerWeek: number,
  resourceBySkill: Map<string, SkillResourceRow>
): RoadmapWeek[] {
  const entries = orderedSkillEntries(missingSkills)
  if (entries.length === 0) return []

  const rows: BucketRow[] = entries.map(({ key, display }) => {
    const row = resourceBySkill.get(key)
    if (row) {
      return {
        key,
        display,
        hours: row.estimated_hours,
        resources: Array.isArray(row.resources) ? row.resources : [],
        project: row.project || genericProject(display),
      }
    }
    return {
      key,
      display,
      hours: 6,
      resources: genericResources(display),
      project: genericProject(display),
    }
  })

  const cap = Math.max(1, Math.min(80, hoursPerWeek))
  const weeks: RoadmapWeek[] = []
  let bucket: BucketRow[] = []
  let bucketHours = 0

  const flush = () => {
    if (bucket.length === 0) return
    const skills = bucket.map((b) => b.display)
    const hours = bucket.reduce((s, b) => s + b.hours, 0)
    const resources = dedupeResources(bucket.flatMap((b) => b.resources))
    const project = bucket.map((b) => b.project).join(' • ')
    const copy = enrichWeekCopy(skills)
    weeks.push({
      week: weeks.length + 1,
      skills,
      hours,
      resources,
      project,
      completed: false,
      guideline: copy.guideline,
      key_points: copy.key_points,
    })
    bucket = []
    bucketHours = 0
  }

  for (const row of rows) {
    if (weeks.length >= MAX_ROADMAP_WEEKS) {
      const last = weeks[weeks.length - 1]
      last.skills.push(row.display)
      last.hours += row.hours
      last.resources = dedupeResources([...last.resources, ...row.resources])
      last.project = `${last.project} • ${row.project}`
      const mergedCopy = enrichWeekCopy(last.skills)
      last.guideline = mergedCopy.guideline
      last.key_points = mergedCopy.key_points
      continue
    }

    if (bucketHours > 0 && bucketHours + row.hours > cap) {
      flush()
    }

    bucket.push(row)
    bucketHours += row.hours

    if (bucketHours >= cap) {
      flush()
    }
  }

  flush()

  weeks.forEach((w, i) => {
    w.week = i + 1
    const c = enrichWeekCopy(w.skills)
    if (!w.guideline) w.guideline = c.guideline
    if (!w.key_points?.length) w.key_points = c.key_points
  })

  return weeks.slice(0, MAX_ROADMAP_WEEKS)
}
