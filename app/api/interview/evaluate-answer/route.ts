import Groq from 'groq-sdk'
import { NextRequest, NextResponse } from 'next/server'

const PARSE_ERROR = 'AI response could not be parsed. Please try again.'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const question_text = typeof body.question_text === 'string' ? body.question_text.trim() : ''
    const student_answer = typeof body.student_answer === 'string' ? body.student_answer.trim() : ''

    if (!question_text || !student_answer) {
      return NextResponse.json(
        { error: 'question_text and student_answer are required' },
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
        model: 'llama-3.1-8b-instant',
        messages: [
          {
            role: 'system',
            content: `You are a senior technical interviewer evaluating a student's
interview answer. Be constructive, specific, and actionable.
Respond ONLY with a raw JSON object. No markdown, no backticks, no explanation:
{"score": <integer 1-10>, "strengths": "<1-2 sentences>",
"improvements": "<1-2 sentences>", "better_answer": "<3-5 sentences>"}`,
          },
          {
            role: 'user',
            content: `Question: ${question_text}\nStudent answered: ${student_answer}`,
          },
        ],
        max_tokens: 600,
        temperature,
      })
      const raw = completion.choices[0]?.message?.content ?? ''
      return raw.replace(/```json|```/g, '').trim()
    }

    let clean = await runGroq(0.5)
    let evaluation: unknown
    try {
      evaluation = JSON.parse(clean)
    } catch {
      clean = await runGroq(0.3)
      try {
        evaluation = JSON.parse(clean)
      } catch {
        return NextResponse.json({ message: PARSE_ERROR }, { status: 500 })
      }
    }

    return NextResponse.json(evaluation)
  } catch (err) {
    console.error('evaluate-answer error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
