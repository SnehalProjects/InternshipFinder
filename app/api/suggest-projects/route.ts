import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions'

type SuggestProjectsBody = {
  gap_analysis_id: string
  skill_gaps: string[]
}

type ProjectSuggestion = {
  project_title: string
  project_description: string
  skills_covered: string[]
  difficulty: 'beginner' | 'intermediate' | 'advanced'
  estimated_hours: number
  tech_stack: string[]
  github_template_url: string | null
}

function buildPrompt(skills: string[]) {
  const system = `You are a project suggestion engine for CS/IT students preparing for internships. Given a list of missing skills, suggest 3 real-world portfolio projects they can build to demonstrate those skills to recruiters. Each project must be practical, completable in 1–4 weeks, and resume-worthy.`

  const user = `Skill gaps to address: ${skills.map((s) => `- ${s}`).join('\n')}
Return a JSON array of exactly 3 objects, each with:
{
  "project_title": string,
  "project_description": string, // 2–3 sentences
  "skills_covered": string[],    // pick from the provided skill gaps where relevant
  "difficulty": "beginner" | "intermediate" | "advanced",
  "estimated_hours": number,     // integer 8–160
  "tech_stack": string[],
  "github_template_url": string | null
}`

  return { system, user }
}

function tryParseJsonArray(text: string): ProjectSuggestion[] | null {
  try {
    const parsed = JSON.parse(text)
    if (Array.isArray(parsed) && parsed.length === 3) {
      return parsed as ProjectSuggestion[]
    }
  } catch {
    // fall through
  }
  return null
}

export async function POST(req: NextRequest) {
  try {
    const { gap_analysis_id, skill_gaps }: SuggestProjectsBody = await req.json()

    if (!gap_analysis_id || !Array.isArray(skill_gaps)) {
      return NextResponse.json({ error: 'gap_analysis_id and skill_gaps are required' }, { status: 400 })
    }
    if (skill_gaps.length === 0) {
      return NextResponse.json({ error: 'no_skill_gaps' }, { status: 422 })
    }

    const cookieStore = await cookies()
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return cookieStore.getAll()
          },
          setAll() {},
        },
      }
    )

    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'unauthorized' }, { status: 401 })
    }

    const apiKey = process.env.GROQ_API_KEY
    if (!apiKey) {
      return NextResponse.json({ error: 'GROQ_API_KEY is not configured' }, { status: 500 })
    }

    const { system, user: userPrompt } = buildPrompt(skill_gaps)

    const llmRes = await fetch(GROQ_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'llama-3.1-8b-instant',
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: userPrompt },
        ],
        temperature: 0.6,
        max_tokens: 1200,
        stream: false,
      }),
    })

    if (!llmRes.ok) {
      const err = await llmRes.json().catch(() => ({}))
      console.error('Groq error:', llmRes.status, err)
      return NextResponse.json({ error: 'ai_failed' }, { status: 502 })
    }

    const llmJson = await llmRes.json()
    const content: string | undefined =
      llmJson?.choices?.[0]?.message?.content ?? llmJson?.choices?.[0]?.delta?.content

    if (!content) {
      return NextResponse.json({ error: 'invalid_ai_response' }, { status: 502 })
    }

    // Some providers may wrap JSON in markdown; extract the first JSON array
    const jsonMatch = content.match(/\[[\s\S]*\]/)
    const rawJson = jsonMatch ? jsonMatch[0] : content

    const suggestions = tryParseJsonArray(rawJson)
    if (!suggestions) {
      return NextResponse.json({ error: 'unparseable_ai_json' }, { status: 502 })
    }

    // Persist to Supabase
    const rows = suggestions.map((s) => ({
      user_id: user.id,
      gap_analysis_id,
      project_title: s.project_title,
      project_description: s.project_description,
      skills_covered: s.skills_covered,
      difficulty: s.difficulty,
      estimated_hours: Math.max(1, Math.min(400, Math.round(s.estimated_hours || 20))),
      tech_stack: s.tech_stack,
      github_template_url: s.github_template_url,
    }))

    const { data: inserted, error: insertErr } = await supabase
      .from('project_suggestions')
      .insert(rows)
      .select('*')

    if (insertErr) {
      console.error('Supabase insert error:', insertErr)
      return NextResponse.json({ error: 'db_insert_failed' }, { status: 500 })
    }

    return NextResponse.json(inserted, { status: 200 })
  } catch (err) {
    console.error('suggest-projects error:', err)
    return NextResponse.json({ error: 'internal_error' }, { status: 500 })
  }
}

