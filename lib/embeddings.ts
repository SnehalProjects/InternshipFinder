/**
 * Local embeddings via MiniLM (see lib/local/minilm.ts). No cloud APIs.
 */
export { getEmbedding as generateEmbedding, MINILM_DIM } from '@/lib/local/minilm'

export function computeSkillGaps(userSkills: string[], requiredSkills: string[]): string[] {
  const lower = userSkills.map((s) => s.toLowerCase())
  return requiredSkills.filter((r) => !lower.includes(r.toLowerCase()))
}
