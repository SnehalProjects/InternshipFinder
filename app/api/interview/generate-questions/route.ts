import Groq from 'groq-sdk'
import { NextRequest, NextResponse } from 'next/server'

const PARSE_ERROR = 'AI response could not be parsed. Please try again.'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const job_title = typeof body.job_title === 'string' ? body.job_title.trim() : ''
    const company_name = typeof body.company_name === 'string' ? body.company_name.trim() : ''
    const skills_raw = body.skills_list
    const skills_list = Array.isArray(skills_raw)
      ? skills_raw.filter((s: unknown) => typeof s === 'string')
      : []

    if (!job_title || !company_name || skills_list.length === 0) {
      return NextResponse.json(
        { error: 'job_title, company_name, and skills_list are required' },
        { status: 400 }
      )
    }

    const apiKey = process.env.GROQ_API_KEY
    if (!apiKey) {
      return NextResponse.json({ error: 'GROQ_API_KEY is not configured' }, { status: 500 })
    }

    const groq = new Groq({ apiKey })

    async function runGroq(temperature: number) {
      const completion = await groq.chat.completions.create({
        model: 'llama-3.3-70b-versatile',
        messages: [
          {
            role: 'system',
            content: `You are a senior hiring manager at a tech company.
The student is applying for: ${job_title} at ${company_name}.
Required skills: ${skills_list.join(', ')}.
Generate exactly 5 interview questions as a JSON array:
[{"type": "behavioral|technical|situational", "question": "...", "ideal_answer_hints": "..."}]
Rules: exactly 2 behavioral, 2 technical, 1 situational.
Return ONLY the raw JSON array. No markdown, no explanation, no backticks.`,
          },
          {
            role: 'user',
            content: 'Generate the 5 interview questions now.',
          },
        ],
        max_tokens: 1000,
        temperature,
      })
      const raw = completion.choices[0]?.message?.content ?? ''
      return raw.replace(/```json|```/g, '').trim()
    }

    let clean = await runGroq(0.7)
    let questions: unknown
    try {
      questions = JSON.parse(clean)
    } catch {
      clean = await runGroq(0.3)
      try {
        questions = JSON.parse(clean)
      } catch {
        return NextResponse.json({ message: PARSE_ERROR }, { status: 500 })
      }
    }

    return NextResponse.json({ questions })
  } catch (err) {
    console.error('generate-questions error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
