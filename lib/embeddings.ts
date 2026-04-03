import OpenAI from 'openai'

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY! })

export async function generateEmbedding(text: string): Promise<number[]> {
    const res = await openai.embeddings.create({
        model: 'text-embedding-3-small',
        input: text,
        dimensions: 1536,
    })
    return res.data[0].embedding
}

export function computeSkillGaps(userSkills: string[], requiredSkills: string[]): string[] {
    const lower = userSkills.map(s => s.toLowerCase())
    return requiredSkills.filter(r => !lower.includes(r.toLowerCase()))
}