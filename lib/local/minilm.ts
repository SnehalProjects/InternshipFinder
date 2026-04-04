import { env, pipeline } from '@xenova/transformers'

export const MINILM_DIM = 384
const MODEL_ID = 'Xenova/all-MiniLM-L6-v2'

env.allowLocalModels = false

type Extractor = Awaited<ReturnType<typeof pipeline<'feature-extraction'>>>

let extractorPromise: Promise<Extractor> | null = null

function getExtractor(): Promise<Extractor> {
  if (!extractorPromise) {
    extractorPromise = (async () => {
      try {
        console.log('Loading MiniLM pipeline...')
        return await pipeline('feature-extraction', MODEL_ID) as Extractor
      } catch (err) {
        console.error('Failed to load MiniLM model:', err)
        throw err
      }
    })()
  }
  return extractorPromise
}

function tensorToVector(output: { data: Float32Array | Float64Array }): number[] {
  return Array.from(output.data) as number[]
}

/** Single text → 384-d L2-normalized sentence embedding (MiniLM). */
export async function getEmbedding(text: string): Promise<number[]> {
  try {
    const t = text.trim() || 'internship candidate'
    const extractor = await getExtractor()
    // Explicitly handle long text by truncating to avoid pipeline overhead
    const truncated = t.slice(0, 1000)
    const out = await extractor(truncated, { pooling: 'mean', normalize: true })
    return tensorToVector(out as { data: Float32Array })
  } catch (err) {
    console.error('Embedding error:', err)
    return new Array(MINILM_DIM).fill(0)
  }
}
