import Anthropic from '@anthropic-ai/sdk'

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY! })

export interface ExtractedResume {
    skills: string[]
    domains: string[]
    experience_level: 'beginner' | 'intermediate' | 'advanced'
    summary: string
}

export async function extractSkillsFromResume(resumeText: string): Promise<ExtractedResume> {
    const message = await anthropic.messages.create({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1024,
        messages: [{
            role: 'user',
            content: `Analyze this resume. Return ONLY valid JSON, no markdown, no explanation.

Resume:
${resumeText}

Return exactly this shape:
{
  "skills": ["React", "TypeScript", ...],
  "domains": ["web development", "machine learning", ...],
  "experience_level": "beginner",
  "summary": "Two sentence summary."
}`
        }]
    })

    const raw = (message.content[0] as { text: string }).text
    const clean = raw.replace(/```json|```/g, '').trim()
    return JSON.parse(clean)
}