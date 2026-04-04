import { createServerClient } from '@supabase/ssr'
import { createClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'

type EvaluationPayload = {
  score?: number
  strengths?: string
  improvements?: string
  better_answer?: string
}

type TurnPayload = {
  question_index: number
  question_type?: string
  question_text: string
  student_answer: string
  evaluation: EvaluationPayload
}

function isUuid(s: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(s)
}

function numScore(e: EvaluationPayload): number | null {
  const n = Number(e?.score)
  if (!Number.isFinite(n)) return null
  return n
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const internship_id = typeof body.internship_id === 'string' ? body.internship_id.trim() : ''
    const job_title = typeof body.job_title === 'string' ? body.job_title.trim() : ''
    const company_name = typeof body.company_name === 'string' ? body.company_name.trim() : ''
    const skills_raw = body.skills_list
    const skills_list = Array.isArray(skills_raw)
      ? skills_raw.filter((s: unknown) => typeof s === 'string' && s.trim()).map((s: string) => s.trim())
      : []
    const questions = body.questions
    const turns = body.turns as unknown
    const guest_session_id =
      typeof body.session_id === 'string' ? body.session_id.trim() : ''

    if (!isUuid(internship_id)) {
      return NextResponse.json({ error: 'internship_id must be a valid UUID' }, { status: 400 })
    }
    if (!job_title || !company_name) {
      return NextResponse.json({ error: 'job_title and company_name are required' }, { status: 400 })
    }
    if (skills_list.length === 0) {
      return NextResponse.json({ error: 'skills_list must be non-empty' }, { status: 400 })
    }
    if (!Array.isArray(questions) || questions.length === 0) {
      return NextResponse.json({ error: 'questions array is required' }, { status: 400 })
    }
    if (!Array.isArray(turns) || turns.length === 0) {
      return NextResponse.json({ error: 'turns array is required' }, { status: 400 })
    }

    const cookieStore = await cookies()
    const supabaseAuth = createServerClient(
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
    } = await supabaseAuth.auth.getUser()

    let user_id: string | null = null
    let session_id: string | null = null

    if (user) {
      user_id = user.id
    } else {
      if (!guest_session_id || !isUuid(guest_session_id)) {
        return NextResponse.json(
          { error: 'Sign in or pass a valid session_id for guest sessions' },
          { status: 401 }
        )
      }
      session_id = guest_session_id
    }

    const admin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    const normalizedTurns: TurnPayload[] = []
    for (const t of turns) {
      if (!t || typeof t !== 'object') {
        return NextResponse.json({ error: 'Invalid turn payload' }, { status: 400 })
      }
      const o = t as Record<string, unknown>
      const qIdx = Number(o.question_index)
      const qText = typeof o.question_text === 'string' ? o.question_text.trim() : ''
      const ans = typeof o.student_answer === 'string' ? o.student_answer.trim() : ''
      const qType = typeof o.question_type === 'string' ? o.question_type.trim() : ''
      const ev = o.evaluation
      if (!Number.isInteger(qIdx) || qIdx < 0) {
        return NextResponse.json({ error: 'Invalid question_index' }, { status: 400 })
      }
      if (!qText || !ans) {
        return NextResponse.json({ error: 'Each turn needs question_text and student_answer' }, { status: 400 })
      }
      if (!ev || typeof ev !== 'object') {
        return NextResponse.json({ error: 'Each turn needs evaluation object' }, { status: 400 })
      }
      normalizedTurns.push({
        question_index: qIdx,
        question_type: qType,
        question_text: qText,
        student_answer: ans,
        evaluation: ev as EvaluationPayload,
      })
    }

    const scores = normalizedTurns.map((t) => numScore(t.evaluation)).filter((n): n is number => n !== null)
    const average_score =
      scores.length > 0 ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 100) / 100 : null

    const { data: sessionRow, error: sessionErr } = await admin
      .from('interview_sessions')
      .insert({
        user_id,
        session_id,
        internship_id,
        job_title,
        company_name,
        skills_list,
        questions,
        average_score,
        status: 'completed',
        completed_at: new Date().toISOString(),
      })
      .select('id')
      .single()

    if (sessionErr || !sessionRow) {
      console.error('interview_sessions insert:', sessionErr)
      return NextResponse.json({ error: sessionErr?.message ?? 'Failed to save session' }, { status: 500 })
    }

    const sessionUuid = sessionRow.id as string

    const responseRows = normalizedTurns.map((t) => ({
      session_id: sessionUuid,
      question_index: t.question_index,
      question_type: t.question_type ?? '',
      question_text: t.question_text,
      student_answer: t.student_answer,
      evaluation: t.evaluation as Record<string, unknown>,
    }))

    const { error: respErr } = await admin.from('interview_responses').insert(responseRows)

    if (respErr) {
      console.error('interview_responses insert:', respErr)
      await admin.from('interview_sessions').delete().eq('id', sessionUuid)
      return NextResponse.json({ error: respErr.message }, { status: 500 })
    }

    return NextResponse.json({
      session_id: sessionUuid,
      average_score,
    })
  } catch (err) {
    console.error('complete-session error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
