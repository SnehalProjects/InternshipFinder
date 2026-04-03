/** Normalize Supabase/pgvector embedding payloads to number[]. */
export function parsePgVector(value: unknown): number[] | null {
  if (value == null) return null
  if (Array.isArray(value)) {
    return value.map((x) => Number(x))
  }
  if (typeof value === 'string') {
    const t = value.trim()
    if (t.startsWith('[')) {
      try {
        const arr = JSON.parse(t) as unknown
        if (Array.isArray(arr)) return arr.map((x) => Number(x))
      } catch {
        /* ignore */
      }
    }
    const parts = t.replace(/^\(/, '').replace(/\)$/, '').split(',')
    const nums = parts.map((p) => Number.parseFloat(p.trim()))
    if (nums.every((n) => !Number.isNaN(n))) return nums
  }
  return null
}
