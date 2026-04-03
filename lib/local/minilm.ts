import { env, pipeline } from '@xenova/transformers'

export const MINILM_DIM = 384
const MODEL_ID = 'Xenova/all-MiniLM-L6-v2'

env.allowLocalModels = false

type Extractor = Awaited<ReturnType<typeof pipeline<'feature-extraction'>>>

let extractorPromise: Promise<Extractor> | null = null

function getExtractor(): Promise<Extractor> {
  if (!extractorPromise) {
    extractorPromise = pipeline('feature-extraction', MODEL_ID) as Promise<Extractor>
  }
  return extractorPromise
}

function tensorToVector(output: { data: Float32Array | Float64Array }): number[] {
  return Array.from(output.data) as number[]
}

/** Single text → 384-d L2-normalized sentence embedding (MiniLM). */
export async function getEmbedding(text: string): Promise<number[]> {
  const t = text.trim() || 'internship candidate'
  const extractor = await getExtractor()
  const out = await extractor(t, { pooling: 'mean', normalize: true })
  return tensorToVector(out as { data: Float32Array })
}

let skillEmbeddingsCache: Map<string, number[]> | null = null

/** One-time embed of catalog strings (cached for process lifetime). */
export async function getSkillEmbeddingMap(catalog: string[]): Promise<Map<string, number[]>> {
  if (skillEmbeddingsCache && skillEmbeddingsCache.size === catalog.length) {
    return skillEmbeddingsCache
  }
  const extractor = await getExtractor()
  const map = new Map<string, number[]>()
  for (const skill of catalog) {
    const out = await extractor(skill, { pooling: 'mean', normalize: true })
    map.set(skill, tensorToVector(out as { data: Float32Array }))
  }
  skillEmbeddingsCache = map
  return map
}
