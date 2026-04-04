const OPENAI_API_KEY = process.env.OPENAI_API_KEY

/** 
 * Single text -> 384-d L2-normalized sentence embedding.
 * Using OpenAI text-embedding-3-small with fixed dimensions to match database schema (384).
 */
export async function getEmbedding(text: string): Promise<number[]> {
  const t = text.trim() || 'internship candidate'
  
  if (!OPENAI_API_KEY) {
    throw new Error('OPENAI_API_KEY is not configured in environment variables.')
  }

  const response = await fetch('https://api.openai.com/v1/embeddings', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${OPENAI_API_KEY}`
    },
    body: JSON.stringify({
      input: t,
      model: 'text-embedding-3-small',
      dimensions: 384
    })
  })

  if (!response.ok) {
    const err = await response.json().catch(() => ({}))
    throw new Error(`OpenAI Embedding Error: ${err?.error?.message || response.statusText}`)
  }

  const result = await response.json()
  return result.data[0].embedding
}

/** 
 * Batch embed of catalog strings.
 * Note: skillEmbeddingsCache will handle session-level caching.
 */
export async function getSkillEmbeddingMap(catalog: string[]): Promise<Map<string, number[]>> {
  const map = new Map<string, number[]>()
  // In a real production app, we'd batch these in one OpenAI call.
  // For simplicity and to maintain compatibility with the existing loop:
  for (const skill of catalog) {
    const emb = await getEmbedding(skill)
    map.set(skill, emb)
  }
  return map
}
